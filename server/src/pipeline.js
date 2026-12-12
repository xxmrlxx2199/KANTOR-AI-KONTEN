import fs from 'node:fs';
import path from 'node:path';
import { STUDIO_ROOT } from './projects.js';

function slugify(text) {
  const base = String(text || 'video-baru')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return base || `video-${Date.now().toString(36)}`;
}

/**
 * Orchestrates Frameflux-style automatic handoff across studio crew desks:
 * Brief -> Meja 2 (3 Konsep) -> [Wait User Choice] -> Meja 3 (Naskah)
 * -> Meja 4 (VO & SFX) -> Meja 5 (Motlab & Render MP4).
 *
 * @param {Map<string, object>} projectStore
 * @param {object} runner
 * @param {(payload: object) => void} broadcast
 */
export function createStudioPipeline(projectStore, runner, broadcast) {
  let active = null;
  // active = { slug, projectDir, brief, stage, selectedConcept, error, updatedAt }

  function getState() {
    if (!active) return null;
    let briefContent = '';
    const briefPath = path.join(active.projectDir, 'brief.md');
    if (fs.existsSync(briefPath)) {
      try {
        briefContent = fs.readFileSync(briefPath, 'utf8');
      } catch {
        briefContent = '';
      }
    }
    return { ...active, briefContent };
  }

  function emit() {
    broadcast({ type: 'pipeline:state', pipeline: getState() });
  }

  function start(brief, styleId = null) {
    const cleanBrief = String(brief || '').trim();
    if (!cleanBrief) {
      return { ok: false, statusCode: 400, error: 'Brief tidak boleh kosong' };
    }
    const slug = slugify(cleanBrief);
    const projectDir = path.join(STUDIO_ROOT, 'projects', slug);
    fs.mkdirSync(path.join(projectDir, 'audio'), { recursive: true });
    fs.mkdirSync(path.join(projectDir, 'motlab'), { recursive: true });

    active = {
      slug,
      projectDir,
      brief: cleanBrief,
      styleId: styleId && styleId !== 'default' ? styleId : null,
      stage: 'konsep', // 'konsep' | 'waiting_concept' | 'naskah' | 'sound' | 'render' | 'done' | 'error'
      selectedConcept: null,
      error: null,
      updatedAt: new Date().toISOString(),
    };
    emit();

    const prompt = [
      `Proyek baru: "${slug}" (folder: "${projectDir}").`,
      `Brief awal dari user: "${cleanBrief}".`,
      `Susun 3 alternatif konsep cerita (Konsep A, Konsep B, Konsep C) yang berbeda hook, pacing, dan gaya visualnya.`,
      `Simpan hasilnya ke "${path.join(projectDir, 'brief.md')}" dengan bagian ringkas untuk Konsep A, Konsep B, dan Konsep C, lalu akhiri dengan status "Menunggu Pilihan Konsep (A/B/C)".`,
    ].join(' ');

    const res = runner.runCommand('konsep-sutradara', prompt, 'konsep-sutradara', active.styleId);
    if (!res.ok) {
      active.stage = 'error';
      active.error = res.error;
      emit();
      return res;
    }
    return { ok: true, statusCode: 202, pipeline: getState() };
  }

  function selectConcept(choice) {
    if (!active) {
      return { ok: false, statusCode: 404, error: 'Tidak ada pipeline aktif' };
    }
    const cleanChoice = String(choice || '').trim();
    if (!cleanChoice) {
      return { ok: false, statusCode: 400, error: 'Pilihan konsep tidak boleh kosong' };
    }

    active.selectedConcept = cleanChoice;
    active.stage = 'naskah';
    active.error = null;
    active.updatedAt = new Date().toISOString();
    emit();

    const briefPath = path.join(active.projectDir, 'brief.md');
    if (fs.existsSync(briefPath)) {
      fs.appendFileSync(briefPath, `\n\n## Konsep Terpilih\nUser memilih: **${cleanChoice}**\n`, 'utf8');
    }

    const prompt = [
      `Untuk proyek "${active.slug}" di "${active.projectDir}", user memilih: "${cleanChoice}".`,
      `Baca "${briefPath}", lalu pecah konsep terpilih menjadi naskah narasi VO, on-screen copy, estimasi durasi (detik), dan arahan visual per scene.`,
      `Simpan ke "${path.join(active.projectDir, 'storyboard.md')}" dan "${path.join(active.projectDir, 'script.json')}".`,
    ].join(' ');

    const res = runner.runCommand('penulis-naskah', prompt, 'penulis-naskah', active.styleId);
    if (!res.ok) {
      active.stage = 'error';
      active.error = res.error;
      emit();
      return res;
    }
    return { ok: true, statusCode: 202, pipeline: getState() };
  }

  function onCommandFinished(payload) {
    if (!active) return;
    const crewId = payload?.projectId;
    const exitCode = payload?.exitCode ?? 0;

    const stageOwner = {
      konsep: 'konsep-sutradara',
      naskah: 'penulis-naskah',
      sound: 'sound-engineer',
      render: 'animator-render',
    };
    if (stageOwner[active.stage] !== crewId) return;

    if (exitCode !== 0) {
      active.stage = 'error';
      active.error = payload?.error || `Kru ${crewId} berhenti dengan kode ${exitCode}`;
      active.updatedAt = new Date().toISOString();
      emit();
      return;
    }

    if (active.stage === 'konsep') {
      active.stage = 'waiting_concept';
      active.updatedAt = new Date().toISOString();
      const sutradara = projectStore.get('konsep-sutradara');
      if (sutradara) {
        sutradara.status = 'waiting_approval';
        sutradara.speechBubble = 'Pilih Konsep A/B/C!';
        sutradara.statusReason = `3 opsi konsep siap dipilih (${active.slug})`;
      }
      emit();
      return;
    }

    if (active.stage === 'naskah') {
      active.stage = 'sound';
      active.updatedAt = new Date().toISOString();
      emit();
      const prompt = [
        `Untuk proyek "${active.slug}" di "${active.projectDir}": baca script.json/storyboard.md.`,
        `Generate voiceover narasi menggunakan gemini-api-cli (Gemini TTS) ke "${path.join(active.projectDir, 'audio')}" dan pilih SFX pendukung dari "${path.join(STUDIO_ROOT, 'assets', 'sfx')}".`,
        `Catat durasi aktual audio per scene.`,
      ].join(' ');
      runner.runCommand('sound-engineer', prompt, 'sound-engineer', active.styleId);
      return;
    }

    if (active.stage === 'sound') {
      active.stage = 'render';
      active.updatedAt = new Date().toISOString();
      emit();
      const motlabDir = path.join(active.projectDir, 'motlab');
      const prompt = [
        `Untuk proyek "${active.slug}" di "${active.projectDir}": baca storyboard.md, script.json, dan file audio di audio/.`,
        `Bangun animasi per scene menggunakan skill motlab dan motlab-assets di "${motlabDir}", sinkronkan dengan durasi VO/audio, dan pastikan project.json + scenes/*.html valid.`,
        `PENTING: JANGAN jalankan "motlab render" atau export MP4 dulu! Cukup siapkan proyek untuk preview web interaktif di Motlab Viewer (user yang akan preview dan pilih Export nanti).`,
      ].join(' ');
      runner.runCommand('animator-render', prompt, 'animator-render', active.styleId);
      return;
    }

    if (active.stage === 'render') {
      active.stage = 'done';
      active.updatedAt = new Date().toISOString();
      emit();
    }
  }

  return {
    start,
    selectConcept,
    getState,
    onCommandFinished,
  };
}

import { useState, useRef } from "react";

const toHMS = (secs) => {
  secs = Math.max(0, Math.floor(Number(secs) || 0));
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
};

const STEP_LABELS = ['UPLOAD', 'ANALYZE', 'GET ASSETS', 'GET CODE'];

const styles = {
  app: { background: '#07090d', minHeight: '100vh', color: '#bdc8dc', fontFamily: "'Rajdhani', sans-serif" },
  header: { background: '#0b0e14', borderBottom: '2px solid #e8001a', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 12 },
  logo: { fontFamily: "'Bebas Neue', sans-serif", fontSize: 26, color: '#e8001a', letterSpacing: 3 },
  logoWhite: { color: '#bdc8dc' },
  badge: { background: '#e8001a', color: 'white', fontSize: 10, fontWeight: 700, padding: '3px 8px', letterSpacing: 2 },
  muted: { marginLeft: 'auto', fontSize: 11, color: '#3a4455', fontFamily: 'monospace' },
  container: { maxWidth: 820, margin: '0 auto', padding: '20px 14px' },
  steps: { display: 'flex', gap: 6, marginBottom: 18, flexWrap: 'wrap' },
  panel: { background: '#0b0e14', border: '1px solid #181e2a', padding: 18, marginBottom: 14 },
  panelRed: { background: '#0b0e14', border: '1px solid #181e2a', borderLeft: '3px solid #e8001a', padding: 18, marginBottom: 14 },
  panelGreen: { background: '#0b0e14', border: '1px solid #181e2a', borderLeft: '3px solid #00e87a', padding: 18, marginBottom: 14 },
  panelYellow: { background: '#0b0e14', border: '1px solid #181e2a', borderLeft: '3px solid #f0c000', padding: 18, marginBottom: 14 },
  label: { fontFamily: 'monospace', fontSize: 10, color: '#e8001a', letterSpacing: 3, marginBottom: 10, display: 'block' },
  input: { background: '#05070a', border: '1px solid #181e2a', color: '#bdc8dc', padding: '10px 14px', fontFamily: 'monospace', fontSize: 13, width: '100%', outline: 'none', marginBottom: 10, boxSizing: 'border-box' },
  btn: { background: '#e8001a', color: 'white', border: 'none', padding: '13px 24px', fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: 2, cursor: 'pointer', width: '100%', display: 'block' },
  btnGreen: { background: '#00e87a', color: '#000', border: 'none', padding: '13px 24px', fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: 2, cursor: 'pointer', width: '100%', display: 'block' },
  btnOutline: { background: 'transparent', border: '1px solid #181e2a', color: '#bdc8dc', padding: '8px 16px', fontSize: 13, fontFamily: "'Rajdhani', sans-serif", fontWeight: 600, cursor: 'pointer', letterSpacing: 1 },
  tag: { background: '#181e2a', padding: '3px 8px', fontSize: 11, display: 'inline-block', marginRight: 6, fontFamily: 'monospace' },
  tagRed: { background: '#1a0408', color: '#e8001a', padding: '3px 8px', fontSize: 11, display: 'inline-block', marginRight: 6, fontFamily: 'monospace' },
  tagGreen: { background: '#00100a', color: '#00e87a', padding: '3px 8px', fontSize: 11, display: 'inline-block', marginRight: 6, fontFamily: 'monospace' },
  tagYellow: { background: '#100e00', color: '#f0c000', padding: '3px 8px', fontSize: 11, display: 'inline-block', marginRight: 6, fontFamily: 'monospace' },
  link: (color) => ({ color: color || '#00e87a', textDecoration: 'none', fontSize: 13, fontFamily: 'monospace' }),
  codeBlock: { background: '#030506', border: '1px solid #181e2a', padding: 14, fontFamily: 'monospace', fontSize: 11, color: '#5a9a5a', whiteSpace: 'pre-wrap', wordBreak: 'break-all', maxHeight: 320, overflowY: 'auto', lineHeight: 1.75, marginBottom: 12 },
  card: (borderColor) => ({ background: '#060a0f', border: `1px solid #181e2a`, borderLeft: `3px solid ${borderColor || '#e8001a'}`, padding: 14, marginBottom: 10 }),
  row: { display: 'flex', gap: 10, alignItems: 'center' },
  timeBig: (color) => ({ fontSize: 30, fontFamily: 'monospace', color: color || '#00e87a', letterSpacing: 2 }),
  hint: { fontSize: 11, color: '#3a4455', fontFamily: 'monospace', marginTop: 6 },
  loader: { textAlign: 'center', padding: '32px 0' },
  analyzeBox: { background: '#060a0f', border: '1px dashed #181e2a', padding: 20, textAlign: 'center', marginBottom: 14 },
  progressText: { fontFamily: 'monospace', color: '#00e87a', fontSize: 14, marginBottom: 6 },
  dot: { display: 'inline-block', animation: 'pulse 1s infinite' },
};

const stepStyle = (current, n) => {
  const active = current === n;
  const done = current > n;
  return {
    display: 'flex', alignItems: 'center', gap: 7,
    padding: '6px 12px',
    border: `1px solid ${done ? '#00e87a' : active ? '#e8001a' : '#181e2a'}`,
    color: done ? '#00e87a' : active ? '#bdc8dc' : '#3a4455',
    background: done ? 'rgba(0,232,122,0.04)' : active ? 'rgba(232,0,26,0.07)' : 'transparent',
    fontSize: 12, fontWeight: 700, letterSpacing: 1,
  };
};

const numStyle = (current, n) => {
  const active = current === n;
  const done = current > n;
  return {
    width: 18, height: 18,
    background: done ? '#00e87a' : active ? '#e8001a' : '#181e2a',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 10, color: done ? '#000' : active ? 'white' : '#3a4455',
    fontFamily: 'monospace', flexShrink: 0,
  };
};

export default function App() {
  const [step, setStep] = useState(1);
  const [videoFile, setVideoFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [videoDuration, setVideoDuration] = useState(0);
  const [targetDuration, setTargetDuration] = useState('60');
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [overlayFiles, setOverlayFiles] = useState([]);
  const [musicFile, setMusicFile] = useState(null);
  const [colabCode, setColabCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const videoRef = useRef(null);

  const handleVideoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setVideoFile(file);
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setError('');
  };

  const extractFrames = async (video, count = 10) => {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 180;
    const ctx = canvas.getContext('2d');
    const frames = [];
    const dur = video.duration;
    for (let i = 0; i < count; i++) {
      const time = i === 0 ? 0 : (dur / (count - 1)) * i;
      await new Promise((resolve) => {
        video.currentTime = Math.min(time, dur - 0.1);
        const onSeeked = () => {
          ctx.drawImage(video, 0, 0, 320, 180);
          frames.push({ time: time.toFixed(1), data: canvas.toDataURL('image/jpeg', 0.45).split(',')[1] });
          video.removeEventListener('seeked', onSeeked);
          resolve();
        };
        video.addEventListener('seeked', onSeeked);
      });
    }
    return frames;
  };

  const analyzeVideo = async () => {
    if (!videoRef.current) return;
    setAnalyzing(true);
    setError('');
    setProgress('Extracting frames from video...');
    try {
      const video = videoRef.current;
      await new Promise(r => { if (video.readyState >= 2) r(); else video.onloadeddata = r; });
      const frames = await extractFrames(video, 10);
      setProgress('Sending to AI for analysis...');
      const frameContent = frames.flatMap(f => [
        { type: "text", text: `Frame at ${f.time}s:` },
        { type: "image", source: { type: "base64", media_type: "image/jpeg", data: f.data } }
      ]);
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: [
              ...frameContent,
              {
                type: "text",
                text: `This video is ${video.duration.toFixed(0)} seconds long. The user wants a ${targetDuration}-second highlight clip.

Analyze the frames. Find the most engaging/dramatic/action-packed section for the hook. Return ONLY valid JSON — no markdown, no explanation, no backticks:
{
  "hook_start": "HH:MM:SS",
  "hook_end": "HH:MM:SS",
  "hook_reason": "one sentence explanation",
  "video_topic": "5-word description of video content",
  "overlays": [
    {"label": "describe what overlay shows", "pexels_search": "2-3 word pexels search term", "at_second": 3, "duration": 5},
    {"label": "describe what overlay shows", "pexels_search": "2-3 word pexels search term", "at_second": 15, "duration": 4},
    {"label": "describe what overlay shows", "pexels_search": "2-3 word pexels search term", "at_second": 28, "duration": 5}
  ],
  "music_mood": "3-word mood description",
  "pixabay_music_search": "2-3 word music search",
  "sound_effects": [
    {"label": "effect description", "pixabay_search": "search term", "at_second": 1},
    {"label": "effect description", "pixabay_search": "search term", "at_second": 10}
  ]
}`
              }
            ]
          }]
        })
      });
      setProgress('Processing AI response...');
      const data = await response.json();
      const text = data.content?.find(c => c.type === 'text')?.text || '';
      const clean = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      setAnalysis(parsed);
      setOverlayFiles(new Array(parsed.overlays.length).fill(null));
      setStep(3);
    } catch (err) {
      setError('Analysis failed: ' + err.message + ' — Try again or check video format.');
    }
    setAnalyzing(false);
    setProgress('');
  };

  const handleOverlayUpload = (i, file) => {
    const updated = [...overlayFiles];
    updated[i] = file;
    setOverlayFiles(updated);
  };

  const generateColabCode = () => {
    if (!analysis) return;
    const overlaySection = analysis.overlays.map((ov, i) => `
# --- Overlay ${i + 1}: ${ov.label} (at ${ov.at_second}s for ${ov.duration}s)
!ffmpeg -i step_${i === 0 ? 'hook' : i}.mp4 -i overlay_${i + 1}.mp4 \\
  -filter_complex "[1:v]scale=iw/3:ih/3,format=yuva420p,colorchannelmixer=aa=0.85[ov];[0:v][ov]overlay=W-w-20:H-h-20:enable='between(t,${ov.at_second},${ov.at_second + ov.duration})'" \\
  -c:a copy step_${i + 1}.mp4
print("Overlay ${i + 1} done ✓")`).join('\n');

    const sfxSection = analysis.sound_effects.map((sf, i) => `
# --- SFX ${i + 1}: ${sf.label} (at ${sf.at_second}s)
!ffmpeg -i with_music.mp4 -i sfx_${i + 1}.mp3 \\
  -filter_complex "[1:a]adelay=${sf.at_second * 1000}|${sf.at_second * 1000},volume=0.6[sfx];[0:a][sfx]amix=inputs=2:duration=first[aout]" \\
  -map 0:v -map "[aout]" -c:v copy sfx_out_${i + 1}.mp4
print("SFX ${i + 1} done ✓")`).join('\n');

    const code = `# ================================================
# 🤖 AI VIDEO EDITOR — AUTO GENERATED
# Topic: ${analysis.video_topic}
# Hook: ${analysis.hook_start} → ${analysis.hook_end}
# ================================================

# ── CELL 1: Install tools (run once) ────────────
!pip install yt-dlp -q
!apt-get install -y ffmpeg -q
import os
print("Setup complete ✓")

# ── CELL 2: Upload all files ─────────────────────
from google.colab import files
print("Upload: original video, overlay_1.mp4, overlay_2.mp4, overlay_3.mp4")
print("Upload: background_music.mp3, sfx_1.mp3, sfx_2.mp3")
uploaded = files.upload()

# ── CELL 3: Cut hook clip ────────────────────────
!ffmpeg -i original_video.mp4 \\
  -ss ${analysis.hook_start} -to ${analysis.hook_end} \\
  -c copy hook.mp4
print("Hook clip cut ✓")

# ── CELL 4: Add overlays ─────────────────────────
${overlaySection}

# ── CELL 5: Add background music ─────────────────
!ffmpeg -i step_${analysis.overlays.length}.mp4 -i background_music.mp3 \\
  -filter_complex "[1:a]volume=0.25[music];[0:a][music]amix=inputs=2:duration=first[aout]" \\
  -map 0:v -map "[aout]" -c:v copy with_music.mp4
print("Music added ✓")

# ── CELL 6: Add sound effects ────────────────────
${sfxSection}

# ── CELL 7: Download final video ─────────────────
from google.colab import files
final = "sfx_out_${analysis.sound_effects.length}.mp4"
files.download(final)
print("✅ DONE! Download started.")`;

    setColabCode(code);
    setStep(4);
  };

  const copyCode = () => {
    navigator.clipboard.writeText(colabCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div style={styles.app}>
      <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Rajdhani:wght@400;600;700&display=swap" rel="stylesheet" />
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.3}} input[type=file]{color:#3a4455;font-size:12px;font-family:monospace}`}</style>

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.logo}>AI<span style={styles.logoWhite}>HOOK</span></div>
        <div style={styles.badge}>FREE</div>
        <div style={styles.muted}>Video Hook Finder + Auto Editor</div>
      </div>

      <div style={styles.container}>

        {/* Step indicators */}
        <div style={styles.steps}>
          {STEP_LABELS.map((label, i) => {
            const n = i + 1;
            return (
              <div key={n} style={stepStyle(step, n)}>
                <div style={numStyle(step, n)}>{step > n ? '✓' : n}</div>
                {label}
              </div>
            );
          })}
        </div>

        {/* ── STEP 1: Upload ── */}
        {step === 1 && (
          <div style={styles.panelRed}>
            <span style={styles.label}>// STEP 01 — UPLOAD YOUR VIDEO</span>
            <input type="file" accept="video/*" onChange={handleVideoUpload} style={{ marginBottom: 12 }} />
            {videoUrl && (
              <>
                <video
                  ref={videoRef}
                  src={videoUrl}
                  controls
                  style={{ width: '100%', marginBottom: 12, background: '#000', display: 'block' }}
                  onLoadedMetadata={e => setVideoDuration(e.target.duration)}
                />
                <div style={{ marginBottom: 14 }}>
                  <span style={styles.label}>// CLIP DURATION YOU WANT (seconds)</span>
                  <div style={styles.row}>
                    <input
                      type="number"
                      value={targetDuration}
                      onChange={e => setTargetDuration(e.target.value)}
                      style={{ ...styles.input, width: 90, marginBottom: 0 }}
                      min="10" max="600"
                    />
                    <span style={{ color: '#3a4455', fontSize: 12, fontFamily: 'monospace' }}>
                      seconds &nbsp;|&nbsp; video total: {Math.floor(videoDuration)}s
                    </span>
                  </div>
                </div>
                <button style={styles.btn} onClick={() => setStep(2)}>NEXT: ANALYZE VIDEO →</button>
              </>
            )}
          </div>
        )}

        {/* ── STEP 2: Analyze ── */}
        {step === 2 && (
          <div style={styles.panelRed}>
            <span style={styles.label}>// STEP 02 — AI ANALYSIS</span>
            {videoUrl && (
              <video
                ref={videoRef}
                src={videoUrl}
                style={{ width: '100%', marginBottom: 12, background: '#000', display: 'block' }}
                onLoadedMetadata={e => setVideoDuration(e.target.duration)}
                muted
              />
            )}
            {error && (
              <div style={{ background: '#1a0408', border: '1px solid #e8001a', padding: 12, marginBottom: 12, fontFamily: 'monospace', fontSize: 12, color: '#ff6677' }}>
                ⚠ {error}
              </div>
            )}
            {analyzing ? (
              <div style={styles.loader}>
                <div style={{ fontSize: 36, marginBottom: 10 }}>⚙</div>
                <div style={styles.progressText}>{progress} <span style={styles.dot}>...</span></div>
                <div style={{ color: '#3a4455', fontSize: 11, fontFamily: 'monospace' }}>Extracting {10} frames and sending to AI</div>
              </div>
            ) : (
              <>
                <div style={styles.analyzeBox}>
                  <div style={{ fontSize: 13, color: '#3a4455', fontFamily: 'monospace', marginBottom: 10 }}>
                    AI will extract 10 frames → find best hook → suggest overlays + music
                  </div>
                  <button style={styles.btn} onClick={analyzeVideo}>🤖 START ANALYSIS</button>
                </div>
                <button style={{ ...styles.btnOutline, marginTop: 6 }} onClick={() => setStep(1)}>← BACK</button>
              </>
            )}
          </div>
        )}

        {/* ── STEP 3: Assets ── */}
        {step === 3 && analysis && (
          <>
            {/* Hook Result */}
            <div style={styles.panelRed}>
              <span style={styles.label}>// HOOK DETECTED ✓</span>
              <div style={{ display: 'flex', gap: 12, marginBottom: 10, flexWrap: 'wrap' }}>
                <div style={{ background: '#060a0f', padding: '10px 18px', flex: 1, minWidth: 100 }}>
                  <div style={{ fontSize: 10, color: '#3a4455', fontFamily: 'monospace', marginBottom: 4 }}>▶ START</div>
                  <div style={styles.timeBig('#00e87a')}>{analysis.hook_start}</div>
                </div>
                <div style={{ background: '#060a0f', padding: '10px 18px', flex: 1, minWidth: 100 }}>
                  <div style={{ fontSize: 10, color: '#3a4455', fontFamily: 'monospace', marginBottom: 4 }}>⏹ END</div>
                  <div style={styles.timeBig('#e8001a')}>{analysis.hook_end}</div>
                </div>
                <div style={{ background: '#060a0f', padding: '10px 18px', flex: 2, minWidth: 160 }}>
                  <div style={{ fontSize: 10, color: '#3a4455', fontFamily: 'monospace', marginBottom: 4 }}>TOPIC</div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{analysis.video_topic}</div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: '#6070a0', fontFamily: 'monospace', padding: '8px 12px', background: '#060a0f' }}>
                💡 {analysis.hook_reason}
              </div>
            </div>

            {/* Overlays */}
            <div style={styles.panel}>
              <span style={styles.label}>// OVERLAY CLIPS — PEXELS (FREE, NO WATERMARK)</span>
              {analysis.overlays.map((ov, i) => (
                <div key={i} style={styles.card('#e8001a')}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
                    <div>
                      <span style={styles.tagRed}>overlay_{i + 1}.mp4</span>
                      <span style={{ fontSize: 14, fontWeight: 600 }}>{ov.label}</span>
                    </div>
                    <span style={styles.tag}>at {ov.at_second}s · {ov.duration}s</span>
                  </div>
                  <a
                    href={`https://www.pexels.com/search/videos/${encodeURIComponent(ov.pexels_search)}/`}
                    target="_blank" rel="noopener noreferrer"
                    style={styles.link('#00e87a')}
                  >
                    🔗 Search Pexels: "{ov.pexels_search}"
                  </a>
                  <div style={styles.hint}>Download → rename to overlay_{i + 1}.mp4 → upload below</div>
                  <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <input type="file" accept="video/*" onChange={e => handleOverlayUpload(i, e.target.files[0])} />
                    {overlayFiles[i] && <span style={{ color: '#00e87a', fontSize: 11, fontFamily: 'monospace' }}>✓ {overlayFiles[i].name}</span>}
                  </div>
                </div>
              ))}
            </div>

            {/* Music */}
            <div style={styles.panelGreen}>
              <span style={{ ...styles.label, color: '#00e87a' }}>// BACKGROUND MUSIC — PIXABAY (FREE, NO WATERMARK)</span>
              <div style={styles.card('#00e87a')}>
                <div style={{ marginBottom: 8 }}>
                  <span style={styles.tagGreen}>mood</span>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{analysis.music_mood}</span>
                </div>
                <a
                  href={`https://pixabay.com/music/search/${encodeURIComponent(analysis.pixabay_music_search)}/`}
                  target="_blank" rel="noopener noreferrer"
                  style={styles.link('#00e87a')}
                >
                  🎵 Search Pixabay Music: "{analysis.pixabay_music_search}"
                </a>
                <div style={styles.hint}>Download MP3 → upload below</div>
                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input type="file" accept="audio/*" onChange={e => setMusicFile(e.target.files[0])} />
                  {musicFile && <span style={{ color: '#00e87a', fontSize: 11, fontFamily: 'monospace' }}>✓ {musicFile.name}</span>}
                </div>
              </div>
            </div>

            {/* Sound Effects */}
            <div style={styles.panelYellow}>
              <span style={{ ...styles.label, color: '#f0c000' }}>// SOUND EFFECTS — PIXABAY (FREE)</span>
              {analysis.sound_effects.map((sf, i) => (
                <div key={i} style={styles.card('#f0c000')}>
                  <div style={{ marginBottom: 6 }}>
                    <span style={styles.tagYellow}>sfx_{i + 1}.mp3</span>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{sf.label}</span>
                    <span style={{ ...styles.tag, marginLeft: 8 }}>at {sf.at_second}s</span>
                  </div>
                  <a
                    href={`https://pixabay.com/sound-effects/search/${encodeURIComponent(sf.pixabay_search)}/`}
                    target="_blank" rel="noopener noreferrer"
                    style={styles.link('#f0c000')}
                  >
                    🔊 Search Pixabay SFX: "{sf.pixabay_search}"
                  </a>
                </div>
              ))}
            </div>

            <button style={styles.btnGreen} onClick={generateColabCode}>
              GENERATE COLAB ASSEMBLY CODE →
            </button>
          </>
        )}

        {/* ── STEP 4: Code ── */}
        {step === 4 && colabCode && (
          <div style={styles.panel}>
            <span style={styles.label}>// STEP 04 — COLAB CODE READY</span>
            <div style={{ fontSize: 12, color: '#3a4455', fontFamily: 'monospace', marginBottom: 12 }}>
              colab.research.google.com → New Notebook → Paste → Run each cell one by one
            </div>
            <div style={styles.codeBlock}>{colabCode}</div>
            <button
              style={{ ...styles.btn, background: copied ? '#00e87a' : '#e8001a', color: copied ? '#000' : 'white', marginBottom: 10 }}
              onClick={copyCode}
            >
              {copied ? '✓ COPIED!' : 'COPY CODE'}
            </button>
            <button style={{ ...styles.btnOutline }} onClick={() => setStep(3)}>
              ← BACK TO ASSETS
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

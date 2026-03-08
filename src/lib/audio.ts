"use client";

// Web Audio API magic for background and interaction sounds

let audioCtx: AudioContext | null = null;
let bgmOsc: OscillatorNode | null = null;
let bgmGain: GainNode | null = null;

const getCtx = () => {
    if (typeof window === "undefined") return null;
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
};

export const playBGM = () => {
    try {
        const ctx = getCtx();
        if (!ctx) return;
        if (bgmOsc) return; // already playing

        bgmOsc = ctx.createOscillator();
        bgmGain = ctx.createGain();

        // Deep cosmic hum
        bgmOsc.type = 'sine';
        bgmOsc.frequency.value = 80;

        bgmGain.gain.setValueAtTime(0, ctx.currentTime);
        bgmGain.gain.linearRampToValueAtTime(0.02, ctx.currentTime + 3);

        bgmOsc.connect(bgmGain);
        bgmGain.connect(ctx.destination);

        bgmOsc.start();
    } catch (e) {
        // block
    }
};

export const stopBGM = () => {
    try {
        const ctx = getCtx();
        if (!ctx || !bgmGain || !bgmOsc) return;

        bgmGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 2);

        const osc = bgmOsc;
        setTimeout(() => {
            try {
                osc.stop();
            } catch (e) { }
        }, 2000);

        bgmOsc = null;
        bgmGain = null;
    } catch (e) { }
};

export const playDrawSound = () => {
    try {
        const ctx = getCtx();
        if (!ctx) return;

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        // Fast snap sound for drawing a card
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.1);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(4000, now);
        filter.frequency.exponentialRampToValueAtTime(100, now + 0.1);

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.15, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.15);
    } catch (e) { }
};

export const playShuffleSound = () => {
    try {
        const ctx = getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;

        // Sequence of rapid card flick noises
        for (let i = 0; i < 6; i++) {
            const time = now + i * 0.08;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const filter = ctx.createBiquadFilter();

            osc.type = 'square';
            osc.frequency.setValueAtTime(200 + Math.random() * 100, time);

            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(2000, time);
            filter.Q.value = 1;

            gain.gain.setValueAtTime(0, time);
            gain.gain.linearRampToValueAtTime(0.03, time + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);

            osc.start(time);
            osc.stop(time + 0.06);
        }
    } catch (e) { }
};

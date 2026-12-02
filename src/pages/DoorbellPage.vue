<script setup>
import projects from '@/projects.json';
import hardwareImg from '@/assets/images/hardware.jpg';
import agentWorkingGif from '@/assets/images/agent-working.gif';
import resultGif from '@/assets/images/result.gif';

// Pull the title, date, image, and skills from projects.json so the
// home page card and this page stay in sync.
const project = projects.find((p) => p.title === 'Agentic Bluetooth Doorbell');

document.title = `${project.title} | Henry Silva`;

// The loop, clockwise from the top of the circle (radius 135, center 200,230).
const loopNodes = [
  { name: 'Coding', detail: 'edit the sketch', x: 200, y: 95 },
  { name: 'Compiling', detail: 'both roles', x: 335, y: 230 },
  { name: 'Testing', detail: 'flash + run tests', x: 200, y: 365 },
  { name: 'Feedback', detail: 'read the timeline', x: 65, y: 230 },
];

// Arcs between the nodes along the same circle, clockwise.
const loopArcs = [
  'M 271.5 115.5 A 135 135 0 0 1 330.4 195',
  'M 330.4 265 A 135 135 0 0 1 271.5 344.5',
  'M 128.5 344.5 A 135 135 0 0 1 69.6 265',
  'M 69.6 195 A 135 135 0 0 1 128.5 115.5',
];

// Protocol diagram: one ring, as the harness sees it over serial.
// Lifeline x positions for the three participants.
const lane = { host: 70, ringer: 245, chime: 420 };

// kind: cmd = host -> board command, evt = board -> host serial line, ble = board <-> board radio
const protocolMessages = [
  { from: 'host', to: 'ringer', label: 'PRESS', kind: 'cmd' },
  { from: 'ringer', to: 'host', label: 'OK cmd=PRESS', kind: 'evt' },
  { from: 'ringer', to: 'host', label: 'EVT PRESS', kind: 'evt' },
  { from: 'ringer', to: 'host', label: 'EVT ACK_LED_BLINK', kind: 'evt' },
  { from: 'ringer', to: 'host', label: 'EVT LINK_UP', kind: 'evt' },
  { from: 'ringer', to: 'chime', label: 'ring write', kind: 'ble' },
  { from: 'ringer', to: 'host', label: 'EVT RING_SENT', kind: 'evt' },
  { from: 'ringer', to: 'host', label: 'EVT ACK_LED_ON', kind: 'evt' },
  { from: 'chime', to: 'host', label: 'EVT CHIME_ON', kind: 'evt' },
].map((m, i) => {
  const x1 = lane[m.from];
  const x2 = lane[m.to];
  const dir = x2 > x1 ? 1 : -1;
  // Labels for chime -> host arrows sit over the ringer/chime gap so they don't cross the ringer lifeline.
  const labelX = m.from === 'chime' ? (lane.ringer + lane.chime) / 2 : (x1 + x2) / 2;
  return { ...m, y: 100 + i * 32, x1: x1 + dir * 4, x2: x2 - dir * 4, labelX };
});

const protocolHeight = 100 + protocolMessages.length * 32 + 20;

const samplePrompt =
  'Read CLAUDE.md and the specs, then write the doorbell firmware and keep running python3 run_tests.py until every test passes on the boards.';
</script>

<template>
<div class="min-h-screen p-4 sm:p-10 bg-neutral-800 text-white">
  <article class="max-w-4xl mx-auto py-8 space-y-10">
    <a href="/" class="inline-block text-neutral-400 hover:text-white">&larr; Back to home</a>

    <!-- Header -->
    <header class="space-y-3">
      <h1 class="text-4xl sm:text-5xl font-bold">{{ project.title }}</h1>
      <div class="text-neutral-400">{{ project.date }}</div>
      <div class="text-neutral-400 italic">Skills: {{ project.skills.join(', ') }}</div>
    </header>

    <img :src="project.imageUrl" :alt="project.title" class="w-full rounded-md shadow-md" />

    <!-- Overview -->
    <section class="space-y-3">
      <h2 class="text-3xl font-semibold">Overview</h2>
      <p>{{ project.description }}</p>
    </section>

    <!-- Hardware -->
    <section class="space-y-3">
      <h2 class="text-3xl font-semibold">Hardware</h2>
      <p>
        Two Arduino Nano 33 IoT boards, each wired the same way with a button and an LED.
        There is no wire between them: one board is the ringer, the other is the chime,
        and they talk over Bluetooth Low Energy. Press the button on the ringer and the
        chime's LED lights up for three seconds.
      </p>
      <img :src="hardwareImg" alt="Two Arduino Nano 33 IoT boards on breadboards, each with a button and an LED" class="w-full rounded-md shadow-md" />
    </section>

    <!-- Agent Workflow -->
    <section class="space-y-4">
      <h2 class="text-3xl font-semibold">Agent Workflow</h2>
      <p>
        There is no simulator. Every run compiles real firmware, flashes it onto both
        boards, and tests them over serial. The agent starts from the spec sheets and
        test cases, then goes around the loop below on its own. The only way out is
        every test passing.
      </p>

      <div class="rounded-md border border-neutral-600 p-4 space-y-2">
        <!-- Inputs -->
        <div class="grid grid-cols-2 gap-2 max-w-md mx-auto text-center">
          <div class="rounded-md bg-neutral-700 px-3 py-2">
            <div class="font-semibold text-sm">Spec Sheets</div>
            <div class="text-xs text-neutral-300">Hardware, design, and protocol.</div>
          </div>
          <div class="rounded-md bg-neutral-700 px-3 py-2">
            <div class="font-semibold text-sm">Test Cases</div>
            <div class="text-xs text-neutral-300">Eight tests define done.</div>
          </div>
        </div>

        <!-- The loop: Coding -> Compiling -> Testing -> Feedback -> Coding -->
        <svg viewBox="0 0 400 470" class="block w-full max-w-md mx-auto" role="img"
             aria-label="Spec sheets and test cases feed a loop: coding, compiling, testing, feedback, and back to coding. The loop exits only when all tests pass.">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" class="fill-neutral-400" />
            </marker>
            <marker id="arrow-pass" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" class="fill-green-400" />
            </marker>
          </defs>

          <!-- Inputs into Coding -->
          <line x1="200" y1="4" x2="200" y2="66" class="stroke-neutral-400" stroke-width="2" marker-end="url(#arrow)" />
          <text x="210" y="38" class="fill-neutral-400" font-size="13">start</text>

          <!-- Loop arcs -->
          <path v-for="d in loopArcs" :key="d" :d="d" fill="none" class="stroke-neutral-400" stroke-width="2" marker-end="url(#arrow)" />
          <text x="18" y="345" class="fill-red-300" font-size="13">tests fail</text>

          <!-- Center label -->
          <text x="200" y="224" text-anchor="middle" class="fill-neutral-400" font-size="14">repeat until</text>
          <text x="200" y="244" text-anchor="middle" class="fill-neutral-400" font-size="14">all tests pass</text>

          <!-- Loop nodes -->
          <g v-for="n in loopNodes" :key="n.name">
            <rect :x="n.x - 58" :y="n.y - 27" width="116" height="54" rx="6" class="fill-neutral-700 stroke-neutral-500" />
            <text :x="n.x" :y="n.y - 3" text-anchor="middle" class="fill-white" font-size="15" font-weight="600">{{ n.name }}</text>
            <text :x="n.x" :y="n.y + 15" text-anchor="middle" class="fill-neutral-300" font-size="11">{{ n.detail }}</text>
          </g>

          <!-- Exit from Testing -->
          <line x1="200" y1="392" x2="200" y2="464" class="stroke-green-400" stroke-width="2" marker-end="url(#arrow-pass)" />
          <text x="210" y="432" class="fill-green-300" font-size="13">all tests pass</text>
        </svg>

        <!-- Output -->
        <div class="rounded-md border border-green-500/60 bg-green-500/10 px-3 py-2 text-center text-green-300">
          &#10003; Working firmware on both boards
        </div>
      </div>

      <figure class="space-y-2">
        <img :src="agentWorkingGif" alt="The agent editing firmware and running the tests in a terminal while both boards blink on the desk" loading="lazy" class="w-full rounded-md shadow-md" />
        <figcaption class="text-sm text-neutral-400 text-center">The agent working through the loop while the boards are flashed and tested.</figcaption>
      </figure>

      <!-- Protocol diagram -->
      <h3 class="text-2xl font-semibold pt-4">Test Protocol</h3>
      <p>
        The test harness can't see an LED, so the firmware has to report what it does.
        The spec defines a simple text protocol over USB serial: the harness sends
        commands, and each board answers with one event per line. Every LED change
        emits its event from the same function that drives the pin, so a passing test
        means the LED really changed.
      </p>

      <div class="rounded-md border border-neutral-600 p-4 space-y-3">
        <svg :viewBox="`0 0 490 ${protocolHeight}`" class="block w-full max-w-xl mx-auto" role="img"
             aria-label="Sequence of one doorbell ring: the harness sends PRESS to the ringer, the ringer reports PRESS, ACK_LED_BLINK, LINK_UP, writes the ring to the chime over Bluetooth, reports RING_SENT and ACK_LED_ON, and the chime reports CHIME_ON.">
          <defs>
            <marker id="p-cmd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" class="fill-sky-400" />
            </marker>
            <marker id="p-evt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" class="fill-neutral-300" />
            </marker>
            <marker id="p-ble" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" class="fill-violet-400" />
            </marker>
          </defs>

          <!-- Participants and lifelines -->
          <g v-for="(x, key) in lane" :key="key">
            <line :x1="x" y1="58" :x2="x" :y2="protocolHeight - 6" class="stroke-neutral-600" stroke-width="1.5" stroke-dasharray="4 4" />
            <rect :x="x - 64" y="8" width="128" height="50" rx="6" class="fill-neutral-700 stroke-neutral-500" />
            <text :x="x" y="30" text-anchor="middle" class="fill-white" font-size="15" font-weight="600">
              {{ key === 'host' ? 'Test Harness' : key === 'ringer' ? 'Ringer' : 'Chime' }}
            </text>
            <text :x="x" y="48" text-anchor="middle" class="fill-neutral-300" font-size="11">
              {{ key === 'host' ? 'PC, over USB serial' : 'Nano 33 IoT' }}
            </text>
          </g>

          <!-- Messages -->
          <g v-for="m in protocolMessages" :key="m.label">
            <line :x1="m.x1" :y1="m.y" :x2="m.x2" :y2="m.y" stroke-width="2"
                  :stroke-dasharray="m.kind === 'ble' ? '6 4' : null"
                  :class="m.kind === 'cmd' ? 'stroke-sky-400' : m.kind === 'ble' ? 'stroke-violet-400' : 'stroke-neutral-300'"
                  :marker-end="`url(#p-${m.kind})`" />
            <text :x="m.labelX" :y="m.y - 7" text-anchor="middle" font-size="12" font-family="ui-monospace, monospace"
                  :class="m.kind === 'cmd' ? 'fill-sky-300' : m.kind === 'ble' ? 'fill-violet-300' : 'fill-neutral-200'">
              {{ m.label }}
            </text>
          </g>
        </svg>

        <!-- Key -->
        <div class="grid sm:grid-cols-3 gap-2 text-xs text-neutral-300">
          <div><span class="text-sky-300 font-semibold">Command</span>: harness to board, e.g. PRESS, RESET, STATUS.</div>
          <div><span class="text-neutral-100 font-semibold">Event</span>: board to harness, one line per thing that happened.</div>
          <div><span class="text-violet-300 font-semibold">Bluetooth</span>: board to board, invisible to the harness.</div>
        </div>

        <!-- Feedback -->
        <div class="rounded-md bg-neutral-700 px-3 py-2 text-sm text-neutral-200">
          The harness checks the events arrive in order. If one is missing, the test fails
          and prints a timeline of both boards, so the agent can see exactly where the ring broke.
        </div>
      </div>
    </section>

    <!-- Results -->
    <section class="space-y-3">
      <h2 class="text-3xl font-semibold">Results</h2>
      <p>
        Running on Claude Opus 5.5, the agent produced working firmware in
        <span class="font-semibold">8m 24s</span> with no intervention needed.
      </p>
      <p class="text-neutral-400">The prompt to get it started:</p>
      <blockquote class="rounded-md bg-neutral-900 border-l-4 border-neutral-500 px-4 py-3 font-mono text-sm text-neutral-200">
        {{ samplePrompt }}
      </blockquote>

      <figure class="space-y-2 pt-2">
        <img :src="resultGif" alt="The agent's final summary in the terminal with the finished doorbell boards on the desk" loading="lazy" class="w-full rounded-md shadow-md" />
        <figcaption class="text-sm text-neutral-400 text-center">The finished run: all tests passing on both boards.</figcaption>
      </figure>
    </section>
  </article>
</div>
</template>

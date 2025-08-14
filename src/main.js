// import * as THREE from "three";
// import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";
// import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
// import { EXRLoader } from "three/addons/loaders/EXRLoader.js";

// console.log("스크립트 로드됨");

// const scene = new THREE.Scene();
// scene.background = new THREE.Color(0xffffff); // 초기값, 이후 하늘 적용 시 대체됨

// const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 5000);
// camera.position.set(0, 1.6, 5);

// const renderer = new THREE.WebGLRenderer({ antialias: true });
// renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
// renderer.setSize(window.innerWidth, window.innerHeight);
// document.body.appendChild(renderer.domElement);

// // Lights
// const hemi = new THREE.HemisphereLight(0xbfd9ff, 0x3a3a47, 0.9); // 하늘/지면색 톤 조정
// scene.add(hemi);
// const dir = new THREE.DirectionalLight(0xffffff, 1);
// dir.position.set(5, 10, 2);
// scene.add(dir);

// // Ground
// const GROUND_SIZE_X = 4000; // 넓은 평면으로 가장자리 라인 방지
// const GROUND_SIZE_Z = 4000;
// const groundGeo = new THREE.PlaneGeometry(GROUND_SIZE_X, GROUND_SIZE_Z, 1, 1);
// // aoMap 사용을 위해 uv2 복제
// if (groundGeo.attributes.uv) {
//   groundGeo.setAttribute('uv2', new THREE.BufferAttribute(groundGeo.attributes.uv.array, 2));
// }
// const groundMat = new THREE.MeshStandardMaterial({ color: 0x2b334a, roughness: 1, metalness: 0 });
// const ground = new THREE.Mesh(groundGeo, groundMat);
// ground.rotation.x = -Math.PI / 2;
// scene.add(ground);
// // 잔디 텍스처 적용 시도(로컬 → 폴백 순서)
// applyGrassTextureToGround();

// // 하늘 배경 적용(로컬 sky.*가 있으면 사용, 없으면 그라데이션 스카이돔)
// applySkyBackground();

// // NPC: 얇은 종이 이미지 카드
// const npcWidth = 2.0;
// const npcHeight = 2.0;
// const npcDepth = 0.02;

// const texLoader = new THREE.TextureLoader();
// const placeholderTex = makePaperTexture();
// placeholderTex.colorSpace = THREE.SRGBColorSpace;

// const frontMat = new THREE.MeshStandardMaterial({
//   map: placeholderTex,
//   transparent: true,
//   side: THREE.FrontSide
// });
// const backMat = new THREE.MeshStandardMaterial({ color: 0xf5f2e8, side: THREE.FrontSide });
// const sideMat = new THREE.MeshStandardMaterial({ color: 0xf0ede3 });

// // BoxMaterial 순서: +x, -x, +y, -y, +z(앞), -z(뒤)
// const npcGeo = new THREE.BoxGeometry(npcWidth, npcHeight, npcDepth);
// let npc = new THREE.Mesh(npcGeo, [sideMat, sideMat, sideMat, sideMat, frontMat, backMat]);
// npc.position.set(0, npcHeight / 2, -5);
// scene.add(npc);
// // 다중 NPC 및 컨트롤러 등록
// const npcs = [];
// // 컨트롤러 관련(복구 단계에서는 사용하지 않음)
// const controllers = [];

// npcs.push(npc);
// npc.dialogLines = [
//   "안녕하세요. 오늘 날씨가 참 좋네요.",
//   "잠깐 산책이라도 하실래요?",
//   "카페에서 차 한 잔 하며 이야기 나눠도 좋아요."
// ];
// /* class NpcController {
//   constructor(mesh, lines) {
//     this.mesh = mesh;
//     this.lines = Array.isArray(lines) && lines.length ? lines : [
//       "안녕하세요. 오늘 날씨가 참 좋네요.",
//       "잠깐 산책이라도 하실래요?",
//       "카페에서 차 한 잔 하며 이야기 나눠도 좋아요."
//     ];
//     const container = document.getElementById('dialog');
//     this.bubble = document.createElement('div');
//     this.bubble.className = 'bubble';
//     this.text = document.createElement('div');
//     this.text.className = 'text';
//     this.bubble.appendChild(this.text);
//     container.appendChild(this.bubble);
//     this.bubble.style.display = 'none';
//     this.bubble.style.opacity = '0';
//     this.bubbleScale = 1.0;
//     // state
//     this.rotating = false;
//     this.rotateStartTime = 0;
//     this.rotateTarget = 0;
//     this.isDialogOpen = false;
//     this.currentLineIndex = 0;
//     this.isTyping = false;
//     this.typingIndex = 0;
//     this.typingSpeed = 130;
//     this.typingStartTime = 0;
//     this.lastTypingTime = 0;
//     this.isPaused = false;
//     this.pauseStartTime = 0;
//     this.startDelayStartMs = 0;
//     this.isLineHold = false;
//     this.isLineGap = false;
//     this.linePhaseStartMs = 0;
//     this.isDialogFadingOut = false;
//     this.isConversationEnding = false;
//     this.isPreviewing = false;
//     this.previewSwitchDueMs = 0;
//   }
//   start() {
//     const container = document.getElementById('dialog');
//     container.classList.remove('hidden');
//     const cam = camera.position;
//     const dx = cam.x - this.mesh.position.x;
//     const dz = cam.z - this.mesh.position.z;
//     this.rotateTarget = Math.atan2(dx, dz);
//     this.rotating = true;
//     this.rotateStartTime = clock.getElapsedTime();
//     this.isDialogOpen = true;
//     this.currentLineIndex = 0;
//     this.isTyping = false;
//     this.typingIndex = 0;
//     this.typingStartTime = clock.getElapsedTime() * 1000;
//     this.lastTypingTime = -this.typingSpeed;
//     this.isPaused = false;
//     this.startDelayStartMs = this.typingStartTime;
//     this.isLineHold = false;
//     this.isLineGap = false;
//     this.isDialogFadingOut = false;
//     this.isConversationEnding = false;
//     this.isPreviewing = false;
//     this.text.textContent = '';
//     this.bubble.style.display = 'flex';
//     requestAnimationFrame(() => { this.bubble.style.opacity = '1'; });
//   }
//   update(delta) {
//     const cam = camera.position;
//     const distance = cam.distanceTo(this.mesh.position);
//     // rotate idle
//     if (!this.rotating && !this.isDialogOpen && distance < AUTO_FACE_DISTANCE) {
//       const dx = cam.x - this.mesh.position.x;
//       const dz = cam.z - this.mesh.position.z;
//       const targetYaw = Math.atan2(dx, dz);
//       let dy = targetYaw - this.mesh.rotation.y;
//       while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
//       const turnSpeed = 2.5; this.mesh.rotation.y += Math.max(Math.min(dy, turnSpeed * delta), -turnSpeed * delta);
//     }
//     if (this.rotating) {
//       const elapsed = clock.getElapsedTime() - this.rotateStartTime;
//       if (elapsed > 0.2) {
//         const progress = Math.min((elapsed - 0.2) / 0.8, 1);
//         const easeOut = 1 - Math.pow(1 - progress, 3);
//         let dy = this.rotateTarget - this.mesh.rotation.y;
//         while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
//         this.mesh.rotation.y += dy * easeOut * 0.8;
//         if (progress >= 1) this.rotating = false;
//       }
//     }
//     // bubble pos/scale
//     this.updateBubblePosition();
//     if (!this.isDialogOpen) return;
//     const now = clock.getElapsedTime() * 1000;
//     const elapsed = now - this.typingStartTime;
//     const fullText = this.lines[this.currentLineIndex] ?? '';
//     if (now - this.startDelayStartMs < START_DELAY_MS) { this.isPreviewing = true; this.text.textContent = PREVIEW_TEXT; return; }
//     if (!this.isTyping && !this.isLineHold && !this.isLineGap && this.currentLineIndex < this.lines.length) {
//       if (!this.isConversationEnding) { this.isTyping = true; this.lastTypingTime = (now - this.typingStartTime) - this.typingSpeed; }
//     }
//     // preview
//     if (PREVIEW_DOTS) {
//       let want = this.isPreviewing;
//       if (!this.isPreviewing && distance > BUBBLE_HIDE_DISTANCE + PREVIEW_HYSTERESIS) want = true;
//       else if (this.isPreviewing && distance < BUBBLE_HIDE_DISTANCE - PREVIEW_HYSTERESIS) want = false;
//       if (want !== this.isPreviewing) { if (!this.previewSwitchDueMs) this.previewSwitchDueMs = now + PREVIEW_STABLE_MS; if (now >= this.previewSwitchDueMs) { this.isPreviewing = want; this.previewSwitchDueMs = 0; } } else { this.previewSwitchDueMs = 0; }
//       if (this.isPreviewing) this.text.textContent = PREVIEW_TEXT;
//     }
//     // typing
//     if (this.isTyping) {
//       if (this.typingIndex < fullText.length) {
//         const ch = fullText[this.typingIndex];
//         if (ch === ' ') {
//           if (!this.isPaused) { this.isPaused = true; this.pauseStartTime = elapsed; }
//           if (elapsed - this.pauseStartTime >= 600) { this.typingIndex++; this.isPaused = false; this.lastTypingTime = elapsed; }
//         } else {
//           if (!this.isPaused) { const since = elapsed - this.lastTypingTime; if (since >= this.typingSpeed) { this.typingIndex++; this.lastTypingTime = elapsed; } }
//         }
//         let display = ''; for (let i = 0; i < this.typingIndex; i++) display += fullText[i];
//         if (!this.isPreviewing) this.text.textContent = display;
//       }
//       if (this.typingIndex >= fullText.length) { if (!this.isLineHold && !this.isLineGap) { this.isLineHold = true; this.linePhaseStartMs = now; } this.isTyping = false; }
//     } else {
//       if (this.isLineHold && now - this.linePhaseStartMs >= LINE_HOLD_MS) { this.isLineHold = false; this.isLineGap = true; this.linePhaseStartMs = now; this.text.textContent = ''; }
//       if (this.isLineGap && now - this.linePhaseStartMs >= LINE_GAP_MS) {
//         this.isLineGap = false; this.typingIndex = 0; const eNow = now - this.typingStartTime; this.lastTypingTime = eNow - this.typingSpeed;
//         if ((this.currentLineIndex + 1) < this.lines.length) { this.currentLineIndex++; this.isTyping = true; }
//         else { if (!this.isDialogFadingOut) { this.isDialogFadingOut = true; this.isConversationEnding = true; this.currentLineIndex = this.lines.length; this.bubble.style.transition = `opacity ${DIALOG_FADE_MS}ms ease-out, transform .3s ease-out`; this.bubble.style.opacity = '0'; setTimeout(() => { this.bubble.style.display = 'none'; this.isDialogOpen = false; this.isDialogFadingOut = false; this.isTyping = false; this.isLineHold = false; this.isLineGap = false; this.isPaused = false; this.isPreviewing = false; this.typingIndex = 0; this.typingStartTime = 0; this.startDelayStartMs = 0; this.isConversationEnding = false; this.mesh.scale.set(1,1,1); }, DIALOG_FADE_MS + 20); } this.mesh.scale.set(1,1,1); }
//       }
//     }
//     // mouth
//     if (!this.isPreviewing && (this.isTyping || this.isPaused)) {
//       const elapsedMs = now - this.typingStartTime;
//       const mouthText = this.lines[this.currentLineIndex] ?? '';
//       if (this.isTyping && !this.isPaused) {
//         const since = elapsedMs - this.lastTypingTime; const prog = since / this.typingSpeed; const cur = mouthText[this.typingIndex - 1]; const isText = cur && cur !== ' ' && cur !== '.' && cur !== ',' && cur !== '?' && cur !== '!'; if (isText && prog >= 0 && prog <= 0.5) { const scale = 1.0 + 0.1 * Math.sin(prog * Math.PI / 0.5); this.mesh.scale.set(scale, scale, scale); } else { this.mesh.scale.set(1,1,1); }
//       } else if (this.isPaused) {
//         const p = (elapsedMs - this.pauseStartTime) / 600; if (p >= 0 && p <= 0.3) { const s = 1.0 + 0.08 * Math.sin(p * Math.PI / 0.3); this.mesh.scale.set(s, s, s); } else { this.mesh.scale.set(1,1,1); }
//       }
//     } else {
//       this.mesh.scale.set(1,1,1);
//     }
//   }
//   updateBubblePosition() {
//     const npcPos = this.mesh.position.clone();
//     const cardHeight = (typeof npcHeight !== 'undefined' ? npcHeight : 2.0);
//     const headWorld = new THREE.Vector3(npcPos.x, npcPos.y + cardHeight + BUBBLE_WORLD_OFFSET, npcPos.z);
//     const screenPos = headWorld.clone().project(camera);
//     if (screenPos.z >= 1) { this.bubble.style.display = 'none'; return; }
//     const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
//     const yBottom = (-screenPos.y * 0.5 + 0.5) * window.innerHeight;
//     let scale = 1.0;
//     if (BUBBLE_SCALE_WITH_DISTANCE) {
//       const dist = camera.position.distanceTo(this.mesh.position);
//       const targetScale = THREE.MathUtils.clamp(BUBBLE_BASE_DIST / dist, BUBBLE_MIN_SCALE, BUBBLE_MAX_SCALE);
//       const isGettingCloser = targetScale > this.bubbleScale;
//       const lerpAlpha = isGettingCloser ? 0.35 : 0.12;
//       this.bubbleScale = THREE.MathUtils.lerp(this.bubbleScale, targetScale, lerpAlpha);
//       scale = this.bubbleScale;
//     }
//     const effectiveOffsetPx = BUBBLE_BOTTOM_OFFSET_PX * Math.max(scale, 0.6);
//     let yBottomWithOffset = yBottom - effectiveOffsetPx;
//     const distForClamp = camera.position.distanceTo(this.mesh.position);
//     const t2 = THREE.MathUtils.clamp((distForClamp - BUBBLE_BOTTOM_LIMIT_NEAR_DIST) / (BUBBLE_BOTTOM_LIMIT_FAR_DIST - BUBBLE_BOTTOM_LIMIT_NEAR_DIST), 0, 1);
//     const maxDownPx = THREE.MathUtils.lerp(BUBBLE_MAX_DOWN_FROM_HEAD_NEAR_PX, BUBBLE_MAX_DOWN_FROM_HEAD_FAR_PX, t2);
//     const maxBottomFromHead = yBottom + maxDownPx;
//     yBottomWithOffset = Math.min(yBottomWithOffset, maxBottomFromHead);
//     const t = THREE.MathUtils.clamp((distForClamp - BUBBLE_BOTTOM_LIMIT_NEAR_DIST) / (BUBBLE_BOTTOM_LIMIT_FAR_DIST - BUBBLE_BOTTOM_LIMIT_NEAR_DIST), 0, 1);
//     const bottomRatio = THREE.MathUtils.lerp(BUBBLE_BOTTOM_LIMIT_NEAR_RATIO, BUBBLE_BOTTOM_LIMIT_FAR_RATIO, t);
//     const maxBottomPx = window.innerHeight * bottomRatio;
//     const clampedBottom = Math.min(yBottomWithOffset, maxBottomPx);
//     this.bubble.style.left = `${x}px`;
//     this.bubble.style.top = `${clampedBottom}px`;
//     this.bubble.style.transform = `translate(-50%, -100%) scale(${scale})`;
//   }
// } */
// // 기본 NPC 컨트롤러 생성(기본 1명)
// // const baseController = new NpcController(npc, npc.dialogLines);
// // controllers.push(baseController);

// // 개별 NPC 업데이트(회전/타이핑/프리뷰/사라짐/입모션)
// function updateNpc(targetNpc, s, delta) {
//   const playerPos = camera.position;
//   const distance = playerPos.distanceTo(targetNpc.position);

//   // 자동 회전(대화 중이 아닐 때 가까우면 살짝 바라보기)
//   if (!s.rotating && !s.isDialogOpen && distance < AUTO_FACE_DISTANCE) {
//     const dx = playerPos.x - targetNpc.position.x;
//     const dz = playerPos.z - targetNpc.position.z;
//     const targetYaw = Math.atan2(dx, dz);
//     let deltaYaw = targetYaw - targetNpc.rotation.y;
//     while (deltaYaw > Math.PI) deltaYaw -= 2 * Math.PI;
//     while (deltaYaw < -Math.PI) deltaYaw += 2 * Math.PI;
//     const turnSpeed = 2.5;
//     targetNpc.rotation.y += Math.max(Math.min(deltaYaw, turnSpeed * delta), -turnSpeed * delta);
//   }

//   // 대화 시작 시 회전 애니메이션
//   if (s.rotating) {
//     const elapsed = clock.getElapsedTime() - s.rotateStartTime;
//     if (elapsed > 0.2) {
//       const progress = Math.min((elapsed - 0.2) / 0.8, 1);
//       const easeOut = 1 - Math.pow(1 - progress, 3);
//       let deltaYaw = s.rotateTarget - targetNpc.rotation.y;
//       while (deltaYaw > Math.PI) deltaYaw -= 2 * Math.PI;
//       while (deltaYaw < -Math.PI) deltaYaw += 2 * Math.PI;
//       targetNpc.rotation.y += deltaYaw * easeOut * 0.8;
//       if (progress >= 1) s.rotating = false;
//     }
//   }

//   // 말풍선 위치 갱신
//   updateNpcBubblePosition(targetNpc, s);

//   // 대화가 열려있지 않으면 종료
//   if (!s.isDialogOpen) return;

//   const now = clock.getElapsedTime() * 1000;
//   const elapsedMs = now - s.typingStartTime;
//   const fullText = s.lines[s.currentLineIndex] ?? '';

//   // 시작 지연 → 프리뷰
//   if (now - s.startDelayStartMs < START_DELAY_MS) {
//     s.isPreviewing = true;
//     s.text.textContent = PREVIEW_TEXT;
//     return;
//   }

//   // 타이핑 시작
//   if (!s.isTyping && !s.isLineHold && !s.isLineGap && s.currentLineIndex < s.lines.length) {
//     if (!s.isConversationEnding) {
//       s.isTyping = true;
//       s.lastTypingTime = (now - s.typingStartTime) - s.typingSpeed;
//     }
//   }

//   // 거리 프리뷰
//   if (PREVIEW_DOTS) {
//     let wantPreview = s.isPreviewing;
//     if (!s.isPreviewing && distance > BUBBLE_HIDE_DISTANCE + PREVIEW_HYSTERESIS) wantPreview = true;
//     else if (s.isPreviewing && distance < BUBBLE_HIDE_DISTANCE - PREVIEW_HYSTERESIS) wantPreview = false;
//     if (wantPreview !== s.isPreviewing) {
//       if (s.previewSwitchDueMs === 0) s.previewSwitchDueMs = now + PREVIEW_STABLE_MS;
//       if (now >= s.previewSwitchDueMs) { s.isPreviewing = wantPreview; s.previewSwitchDueMs = 0; }
//     } else s.previewSwitchDueMs = 0;
//     if (s.isPreviewing) s.text.textContent = PREVIEW_TEXT;
//   }

//   // 타이핑/라인 전환
//   if (s.isTyping) {
//     if (s.typingIndex < fullText.length) {
//       const currentChar = fullText[s.typingIndex];
//       if (currentChar === ' ') {
//         if (!s.isPaused) { s.isPaused = true; s.pauseStartTime = elapsedMs; }
//         if (elapsedMs - s.pauseStartTime >= 600) { s.typingIndex++; s.isPaused = false; s.lastTypingTime = elapsedMs; }
//       } else {
//         if (!s.isPaused) {
//           const sinceLast = elapsedMs - s.lastTypingTime;
//           if (sinceLast >= s.typingSpeed) { s.typingIndex++; s.lastTypingTime = elapsedMs; }
//         }
//       }
//       let display = '';
//       for (let i = 0; i < s.typingIndex; i++) display += fullText[i];
//       if (!s.isPreviewing) s.text.textContent = display;
//     }
//     if (s.typingIndex >= fullText.length) { if (!s.isLineHold && !s.isLineGap) { s.isLineHold = true; s.linePhaseStartMs = now; } s.isTyping = false; }
//   } else {
//     if (s.isLineHold && now - s.linePhaseStartMs >= LINE_HOLD_MS) { s.isLineHold = false; s.isLineGap = true; s.linePhaseStartMs = now; s.text.textContent = ''; }
//     if (s.isLineGap && now - s.linePhaseStartMs >= LINE_GAP_MS) {
//       s.isLineGap = false; s.typingIndex = 0; const eNow = now - s.typingStartTime; s.lastTypingTime = eNow - s.typingSpeed;
//       if ((s.currentLineIndex + 1) < s.lines.length) { s.currentLineIndex++; s.isTyping = true; }
//       else {
//         if (!s.isDialogFadingOut) {
//           s.isDialogFadingOut = true; s.isConversationEnding = true; s.currentLineIndex = s.lines.length;
//           s.bubble.style.transition = `opacity ${DIALOG_FADE_MS}ms ease-out, transform .3s ease-out`;
//           s.bubble.style.opacity = '0';
//           setTimeout(() => {
//             s.bubble.style.display = 'none'; s.isDialogOpen = false; s.isDialogFadingOut = false;
//             s.isTyping = false; s.isLineHold = false; s.isLineGap = false; s.isPaused = false; s.isPreviewing = false;
//             s.typingIndex = 0; s.typingStartTime = 0; s.startDelayStartMs = 0; s.isConversationEnding = false;
//             targetNpc.scale.set(1,1,1);
//           }, DIALOG_FADE_MS + 20);
//         }
//         targetNpc.scale.set(1,1,1);
//       }
//     }
//   }

//   // 입 모션
//   if (!s.isPreviewing && (s.isTyping || s.isPaused)) {
//     const timeSinceLast = elapsedMs - s.lastTypingTime;
//     if (s.isTyping && !s.isPaused) {
//       const charProgress = timeSinceLast / s.typingSpeed;
//       const curCh = (s.lines[s.currentLineIndex] ?? '')[s.typingIndex - 1];
//       const isText = curCh && curCh !== ' ' && curCh !== '.' && curCh !== ',' && curCh !== '?' && curCh !== '!';
//       if (isText && charProgress >= 0 && charProgress <= 0.5) {
//         const scale = 1.0 + 0.1 * Math.sin(charProgress * Math.PI / 0.5);
//         targetNpc.scale.set(scale, scale, scale);
//       } else {
//         targetNpc.scale.set(1,1,1);
//       }
//     } else if (s.isPaused) {
//       const pauseProgress = (elapsedMs - s.pauseStartTime) / 600;
//       if (pauseProgress >= 0 && pauseProgress <= 0.3) {
//         const scale = 1.0 + 0.08 * Math.sin(pauseProgress * Math.PI / 0.3);
//         targetNpc.scale.set(scale, scale, scale);
//       } else {
//         targetNpc.scale.set(1,1,1);
//       }
//     }
//   } else {
//     targetNpc.scale.set(1,1,1);
//   }
// }

// // 플레이어 시작 거리(요청: 조금 더 멀리)
// const PLAYER_START_DIST = 90;

// // NPC가 태양 방향(주광)으로 바라보도록 정렬하고, 그 방향 선상에 플레이어 시작점 배치
// function alignNpcToSunAndPlacePlayer() {
//   // 태양의 위치 벡터(조명 위치 기준) → 하늘 방향
//   const sunVec = dir.position.clone().normalize();
//   // NPC가 태양을 바라보도록 yaw 설정
//   const sunYaw = Math.atan2(sunVec.x, sunVec.z);
//   // 플레이어 쪽을 등지게(180도 더 회전)
//   npc.rotation.y = sunYaw + Math.PI;

//   // NPC 위치에서 태양 방향으로 일정 거리 떨어진 곳에 플레이어 시작
//   const startOffset = sunVec.clone().multiplyScalar(PLAYER_START_DIST);
//   const startPos = npc.position.clone().add(startOffset);
//   camera.position.set(startPos.x, playerHeight, startPos.z);
//   camera.lookAt(npc.position);
// }

// // 추가 NPC 스폰(요청: 빨주노초파남보 등 단색 패널)
// function spawnExtraNpcs() {
//   const colors = [
//     0xff3b30, // 빨강
//     // 2명만 테스트(빨강만 추가)
//   ];
//   const colorLines = [
//     ["빨강 NPC입니다.", "열정이 넘치죠!"]
//   ];
//   const radius = 18;
//   const baseY = npcHeight / 2;
//   colors.forEach((col, idx) => {
//     // 개별 머티리얼(앞/뒤 색, 옆면은 연한 회색)
//     const front = new THREE.MeshStandardMaterial({ color: col, side: THREE.FrontSide });
//     const back  = new THREE.MeshStandardMaterial({ color: col, side: THREE.FrontSide });
//     const side  = new THREE.MeshStandardMaterial({ color: 0xf0ede3 });
//     const m = [side, side, side, side, front, back];
//     const card = new THREE.Mesh(npcGeo, m);
//     const ang = (idx / colors.length) * Math.PI * 2;
//     card.position.set(Math.cos(ang) * radius, baseY, Math.sin(ang) * radius - 5);
//     // 원의 중심을 대략 (0, 0, -5) 근방에 두어 기본 NPC 주변에 배치
//     card.rotation.y = -ang + Math.PI; // 원의 중심을 바라보도록
//     scene.add(card);
//     npcs.push(card);
//     // 개별 대사 설정
//     card.dialogLines = colorLines[idx % colorLines.length];
//     const ctrl = new NpcController(card, card.dialogLines);
//     controllers.push(ctrl);
//   });
// }

// // src 폴더 내 이미지 자동 적용 (존재하는 첫 번째 파일 사용)
// loadFirstExistingTexture([
//   './src/npc.png.png',
//   './src/npc.png',
//   './src/npc.jpg',
//   './src/npc.jpeg',
//   './src/npc.webp'
// ]).then((res) => {
//   if (res) {
//     const { tex, path } = res;
//     tex.colorSpace = THREE.SRGBColorSpace;
//     frontMat.map = tex;
//     frontMat.needsUpdate = true;
//     console.log('NPC 텍스처 적용됨:', path);
//   } else {
//     console.warn('src 폴더에 npc 이미지가 없어 플레이스홀더 사용');
//   }
// });

// function makePaperTexture() {
//   const w = 256, h = 384;
//   const canvas = document.createElement('canvas');
//   canvas.width = w; canvas.height = h;
//   const ctx = canvas.getContext('2d');

//   // 바탕색
//   ctx.fillStyle = '#f7f4ea';
//   ctx.fillRect(0, 0, w, h);

//   // 은은한 세로 그라데이션
//   const grad = ctx.createLinearGradient(0, 0, 0, h);
//   grad.addColorStop(0, 'rgba(0,0,0,0.035)');
//   grad.addColorStop(1, 'rgba(255,255,255,0.0)');
//   ctx.fillStyle = grad;
//   ctx.fillRect(0, 0, w, h);

//   // 가장자리 질감 약간 추가
//   ctx.strokeStyle = 'rgba(0,0,0,0.06)';
//   ctx.lineWidth = 2;
//   ctx.strokeRect(1, 1, w - 2, h - 2);

//   return new THREE.CanvasTexture(canvas);
// }

// async function loadFirstExistingTexture(paths) {
//   for (const p of paths) {
//     try {
//       const tex = await new Promise((resolve, reject) => {
//         texLoader.load(p, resolve, undefined, reject);
//       });
//       return { tex, path: p };
//     } catch (_) {
//       // 다음 후보로 진행
//     }
//   }
//   return null;
// }

// // 잔디 텍스처 자동 적용
// async function applyGrassTextureToGround() {
//   // 선택: 색상 텍스처만 사용하고 PBR 보조맵(normal/roughness/ao/height)은 시도하지 않기
//   // 로그 404를 줄이고 간단한 잔디를 원할 때 false로 둡니다
//   const LOAD_OPTIONAL_PBR_MAPS = false;
//   // 후보 이름/확장자 목록(일반 PBR 명명 규칙 포함)
//   // 확장자 탐색 우선순위: 현재 프로젝트는 png가 많으므로 png를 먼저 시도해 404를 줄임
//   const exts = ['png','jpg','jpeg','webp'];
//   const make = (baseNames) => baseNames.flatMap(n => exts.map(e => `./src/textures/${n}.${e}`));

//   // 컬러 텍스처: 사용자 로컬(ambientCG Grass 008) → 폴백(원격)
//   const baseColorPaths = [
//     './src/textures/Grass008_2K-PNG_Color.png',
//     './src/textures/Grass008_1K-PNG_Color.png',
//     './src/textures/Grass008_2K-JPG_Color.jpg',
//     './src/textures/Grass008_1K-JPG_Color.jpg',
//     './src/textures/grass.png',
//     'https://threejs.org/examples/textures/terrain/grasslight-big.jpg'
//   ];
//   const normalPaths    = make([
//     'Grass01_1K_Normal','Grass01_2K_Normal','Grass01_Normal',
//     'Normal','normal','NormalGL','normalGL','NormalDX','normalDX',
//     'grass_normal','grass_norm'
//   ]);
//   const roughPaths     = make([
//     'Grass01_1K_Roughness','Grass01_2K_Roughness','Grass01_Roughness',
//     'Roughness','roughness','grass_roughness','grass_rough'
//   ]);
//   const aoPaths        = make([
//     'Grass01_1K_AO','Grass01_2K_AO','Grass01_AO',
//     'AO','ao','ambient_occlusion','ambientOcclusion','grass_ao'
//   ]);
//   const heightPaths    = make([
//     // 가장 일반적인 이름부터 시도
//     'Grass01_1K_Height','Grass01_2K_Height','Grass01_Height',
//     'grass_height','height','Height',
//     // displacement 계열은 프로젝트에 없을 수 있으니 후순위로 두어 404를 줄임
//     'displacement','Displacement'
//   ]);

//   const loadOne = async (paths) => {
//     for (const p of paths) {
//       try {
//         const t = await new Promise((resolve, reject) => texLoader.load(p, resolve, undefined, reject));
//         if (t) return t;
//       } catch (_) {}
//     }
//     return null;
//   };

//   // 기본 컬러(또는 단일 이미지) 우선 시도
//   const colorTex = await loadOne(baseColorPaths);
//   // ambientCG Grass 008 명칭 우선 추가
//   const normalCandidates = [
//     './src/textures/Grass008_2K-PNG_NormalDX.png',
//     './src/textures/Grass008_2K-PNG_NormalGL.png',
//     './src/textures/Grass008_1K-PNG_NormalDX.png',
//     './src/textures/Grass008_1K-PNG_NormalGL.png'
//   ];
//   const roughCandidates = [
//     './src/textures/Grass008_2K-PNG_Roughness.png',
//     './src/textures/Grass008_1K-PNG_Roughness.png'
//   ];
//   const aoCandidates = [
//     './src/textures/Grass008_2K-PNG_AmbientOcclusion.png',
//     './src/textures/Grass008_1K-PNG_AmbientOcclusion.png'
//   ];
//   const heightCandidates = [
//     './src/textures/Grass008_2K-PNG_Displacement.png',
//     './src/textures/Grass008_1K-PNG_Displacement.png'
//   ];

//   const normalTex = LOAD_OPTIONAL_PBR_MAPS ? (await loadOne(normalCandidates) || await loadOne(normalPaths)) : null;
//   const roughTex  = LOAD_OPTIONAL_PBR_MAPS ? (await loadOne(roughCandidates)  || await loadOne(roughPaths))  : null;
//   const aoTex     = LOAD_OPTIONAL_PBR_MAPS ? (await loadOne(aoCandidates)     || await loadOne(aoPaths))     : null;
//   const heightTex = LOAD_OPTIONAL_PBR_MAPS ? (await loadOne(heightCandidates) || await loadOne(heightPaths)) : null; // bump용 보조

//   if (!colorTex) {
//     console.warn('잔디 텍스처를 찾지 못해 기본 색상을 유지합니다.');
//     return;
//   }

//   // 공통 타일 반복 설정
//   const repeatX = GROUND_SIZE_X / 6;
//   const repeatZ = GROUND_SIZE_Z / 6;

//   const setRepeat = (t, isColor = false) => {
//     if (!t) return;
//     t.wrapS = t.wrapT = THREE.RepeatWrapping;
//     t.repeat.set(repeatX, repeatZ);
//     if (isColor) t.colorSpace = THREE.SRGBColorSpace;
//   };

//   setRepeat(colorTex, true);
//   setRepeat(normalTex);
//   setRepeat(roughTex);
//   setRepeat(aoTex);
//   setRepeat(heightTex);

//   ground.material = new THREE.MeshStandardMaterial({
//     map: colorTex,
//     normalMap: normalTex || null,
//     roughnessMap: roughTex || null,
//     aoMap: aoTex || null,
//     bumpMap: heightTex || null,
//     bumpScale: heightTex ? 0.05 : 0,
//     roughness: 1,
//     metalness: 0
//   });
//   ground.material.needsUpdate = true;
//   console.log('잔디 텍스처 적용 완료 (PBR 맵 포함 가능)');
// }

// // 하늘 배경: 로컬 이미지가 있으면 큐브맵/Equirect 사용, 없으면 그라데이션 스카이돔
// async function applySkyBackground() {
//   // 1) HDRI(.hdr/.exr) 우선: 있으면 환경/배경 모두 적용
//   const pmrem = new THREE.PMREMGenerator(renderer);
//   const tryLoadHDR = async (path) => new Promise((resolve) => {
//     new RGBELoader().load(path, (hdrTex) => {
//       const env = pmrem.fromEquirectangular(hdrTex).texture;
//       hdrTex.dispose();
//       resolve(env);
//     }, undefined, () => resolve(null));
//   });
//   const tryLoadEXR = async (path) => new Promise((resolve) => {
//     new EXRLoader().load(path, (exrTex) => {
//       const env = pmrem.fromEquirectangular(exrTex).texture;
//       exrTex.dispose();
//       resolve(env);
//     }, undefined, () => resolve(null));
//   });

//   let envMap = null;
//   envMap = await tryLoadHDR('./src/textures/sky.hdr');
//   if (!envMap) envMap = await tryLoadEXR('./src/textures/sky.exr');
//   if (envMap) {
//     scene.environment = envMap;
//     scene.background = envMap; // 배경도 동일하게
//     return;
//   }

//   // 2) equirect 이미지(jpg/png)로 배경만 적용
//   const eqCandidates = ['./src/textures/sky.jpg', './src/textures/sky.png'];
//   const loadImageTexture = (url) => new Promise((resolve, reject) => {
//     texLoader.load(url, resolve, undefined, reject);
//   });
//   for (const p of eqCandidates) {
//     try {
//       const tex = await loadImageTexture(p);
//       if (tex) {
//         tex.mapping = THREE.EquirectangularReflectionMapping;
//         tex.colorSpace = THREE.SRGBColorSpace;
//         scene.background = tex;
//         return;
//       }
//     } catch (_) {}
//   }

//   // 2) 로컬에 없으면 그라데이션 스카이돔 생성
//   const skyGeo = new THREE.SphereGeometry(3000, 48, 32);
//   // 뒷면을 보이게 하고, 단순 그라데이션 텍스처 사용
//   const skyCanvas = document.createElement('canvas');
//   skyCanvas.width = 2; skyCanvas.height = 2;
//   const sctx = skyCanvas.getContext('2d');
//   const grad = sctx.createLinearGradient(0, 0, 0, 2);
//   grad.addColorStop(0, '#a7c7ff'); // 위쪽 밝은 하늘
//   grad.addColorStop(1, '#e7f0ff'); // 수평선 근처
//   sctx.fillStyle = grad; sctx.fillRect(0, 0, 2, 2);
//   const skyTex = new THREE.CanvasTexture(skyCanvas);
//   const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide });
//   const skyMesh = new THREE.Mesh(skyGeo, skyMat);
//   skyMesh.renderOrder = -1;
//   scene.add(skyMesh);
// }

// // UI elements
// const interactBtn = document.getElementById("interactBtn");
// const dialog = document.getElementById("dialog");
// const dialogText = document.getElementById("dialogText");
// const dialogClose = document.getElementById("dialogClose");
// // 닫기 버튼 숨김 및 안전 가드
// if (dialogClose) {
//   dialogClose.style.display = "none";
// }
// let showInteract = false;
// let isDialogOpen = false;

// function setInteractVisible(visible) {
//   if (visible === showInteract) return;
//   showInteract = visible;
//   interactBtn.classList.toggle("hidden", !visible);
// }

// // Controls
// const controls = new PointerLockControls(camera, document.body);
// const uiStart = document.getElementById("start");
// uiStart.addEventListener("click", () => {
//   controls.lock();
// });

// controls.addEventListener("lock", () => {
//   document.getElementById("ui").classList.add("hidden");
// });

// controls.addEventListener("unlock", () => {
//   document.getElementById("ui").classList.remove("hidden");
// });

// // Movement
// const keyState = { forward: false, backward: false, left: false, right: false, jump: false, run: false };

// document.addEventListener("keydown", (e) => {
//   switch (e.code) {
//     case "KeyW": keyState.forward = true; break;
//     case "KeyS": keyState.backward = true; break;
//     case "KeyA": keyState.left = true; break;
//     case "KeyD": keyState.right = true; break;
//     case "Space": keyState.jump = true; break;
//     case "ShiftLeft":
//     case "ShiftRight": keyState.run = true; break;
//   }
// });

// document.addEventListener("keyup", (e) => {
//   switch (e.code) {
//     case "KeyW": keyState.forward = false; break;
//     case "KeyS": keyState.backward = false; break;
//     case "KeyA": keyState.left = false; break;
//     case "KeyD": keyState.right = false; break;
//     case "Space": keyState.jump = false; break;
//     case "ShiftLeft":
//     case "ShiftRight": keyState.run = false; break;
//   }
// });

// // Physics
// let velocityY = 0;
// const playerHeight = 1.6;
// const gravity = -25;
// const walkSpeed = 4.0;
// const runMultiplier = 1.8;
// const jumpVelocity = 8.5;
// let isGrounded = false;

// const clock = new THREE.Clock();

// function updatePlayer(delta) {
//   const direction = new THREE.Vector3();
//   const right = new THREE.Vector3();
//   camera.getWorldDirection(direction);
//   direction.y = 0;
//   direction.normalize();
//   right.crossVectors(direction, new THREE.Vector3(0, 1, 0)).normalize();

//   const speed = walkSpeed * (keyState.run ? runMultiplier : 1);

//   let forward = 0;
//   let strafe = 0;
//   if (keyState.forward) forward += 1;
//   if (keyState.backward) forward -= 1;
//   if (keyState.right) strafe += 1;
//   if (keyState.left) strafe -= 1;

//   const length = Math.hypot(forward, strafe);
//   if (length > 0) {
//     forward /= length;
//     strafe /= length;
//   }

//   controls.moveForward(forward * speed * delta);
//   controls.moveRight(strafe * speed * delta);

//   velocityY += gravity * delta;
//   let newY = camera.position.y + velocityY * delta;

//   const groundY = playerHeight;
//   if (newY < groundY) {
//     newY = groundY;
//     velocityY = 0;
//     isGrounded = true;
//   } else {
//     isGrounded = false;
//   }

//   if (isGrounded && keyState.jump) {
//     velocityY = jumpVelocity;
//     isGrounded = false;
//   }

//   camera.position.y = newY;
// }

// // Interaction
// const INTERACT_DISTANCE = 3.5; // 더 가까이 가야 뜨도록 조정
// const AUTO_FACE_DISTANCE = 4.0; // 더 가까이 가야 NPC가 쳐다봄

// // 말풍선 높이 조절용 상수 (사용자가 손쉽게 수정)
// const BUBBLE_WORLD_OFFSET = 0.0; // 월드 오프셋은 0으로(거리 영향 제거)
// // 화면 픽셀 오프셋(세로): "말풍선의 바닥(꼬리 기준)"을 NPC 머리보다 얼마나 위로 올릴지
// // 양수일수록 위로 이동 (바닥 y에서 이 값을 빼서 위로 올림)
// const BUBBLE_BOTTOM_OFFSET_PX = -200;
// const BUBBLE_HIDE_DISTANCE = 6.0; // 이 거리보다 멀어지면 말풍선 숨김
// // 크기 스케일 옵션 (거리와 함께 자연스럽게 변화시킬지 결정)
// const BUBBLE_SCALE_WITH_DISTANCE = true; // true면 거리 따라 크기 변화
// const BUBBLE_BASE_DIST = 4.0; // 이 거리에서 1.0배
// const BUBBLE_MIN_SCALE = 0.6; // 너무 멀어져도 이 배율보다 작아지지 않음
// const BUBBLE_MAX_SCALE = 2.4; // 더 가까이 가면 더 크게 보이도록 상향

// // 말풍선 하단 클램프(거리 기반): 멀어질수록 더 아래까지 허용하되 바닥까지는 가지 않게
// const BUBBLE_BOTTOM_LIMIT_NEAR_RATIO = 0.88; // 가까울 때 허용 하한(화면 높이 비율)
// const BUBBLE_BOTTOM_LIMIT_FAR_RATIO  = 0.97; // 충분히 멀 때 허용 하한(바닥 근처)
// const BUBBLE_BOTTOM_LIMIT_NEAR_DIST  = 3.0;  // 이 거리 이하는 near 비율 유지
// const BUBBLE_BOTTOM_LIMIT_FAR_DIST   = 12.0; // 이 거리 이상은 far 비율 고정

// // NPC 머리 기준으로 말풍선 바닥이 아래로 내려갈 수 있는 최대치(화면 px)
// // 너무 멀어질 때도 머리와의 이격이 과하게 벌어지지 않게 제한
// const BUBBLE_MAX_DOWN_FROM_HEAD_NEAR_PX = 70;  // 가까울 때 허용치
// const BUBBLE_MAX_DOWN_FROM_HEAD_FAR_PX  = 140; // 멀 때 허용치

// // 텍스트 크기 제한(px)
// const BUBBLE_TEXT_BASE_PX = 14;   // 기본 폰트 크기
// const BUBBLE_TEXT_MAX_PX = 18;    // 가까울 때 최대 폰트 크기
// const BUBBLE_TEXT_MIN_PX = 12;    // 멀 때 최소 폰트 크기

// // 프리뷰(멀리 있을 때) 설정
// const PREVIEW_TEXT = ". . .";    // 멀리 있을 때 표시할 텍스트(띄어쓰기 포함)
// const PREVIEW_FONT_PX = 22;       // 프리뷰일 때 폰트 크기
// let isPreviewing = false;         // 현재 프리뷰 모드 상태
// const PREVIEW_HYSTERESIS = 0.6;  // 프리뷰 전환 히스테리시스(미터)
// const PREVIEW_STABLE_MS = 180;   // 전환 안정 시간(ms)
// let previewSwitchDueMs = 0;      // 전환 예정 시각(안정화용)

// // 말풍선 스케일 상태(히스테리시스용)
// let bubbleScaleState = 1.0;

// // 아주 멀어지면 말풍선을 사라지게 하는 설정(프리뷰보다 더 멀 때)
// const VANISH_DOTS = true;             // 너무 멀면 말풍선도 숨김
// const BUBBLE_VANISH_DISTANCE = 8.0;   // 이 거리부터 사라짐 고려 시작
// const VANISH_HYSTERESIS = 0.8;        // 히스테리시스(미터)
// const VANISH_STABLE_MS = 180;         // 전환 안정 시간(ms)
// let isBubbleVanished = false;         // 현재 사라짐 상태
// let vanishSwitchDueMs = 0;            // 전환 예정 시각(안정화용)

// // 대사 재생 관련 상수/상태
// const LINE_HOLD_MS = 1200; // 문장 타이핑이 끝난 뒤 화면에 유지되는 시간
// const LINE_GAP_MS = 150;  // 지운 뒤 다음 문장 시작까지의 지연(전환 텀)
// const START_DELAY_MS = 350; // 대화 시작 전 살짝 대기
// let dialogQueue = []; // 문자열 배열
// let currentLineIndex = 0;
// let isLineHold = false; // 문장 유지 단계
// let isLineGap = false;  // 다음 문장 전환 대기 단계
// let linePhaseStartMs = 0; // 현재 단계 시작 시간(ms)
// let isDialogFadingOut = false; // 모든 대사 종료 후 페이드아웃 상태
// const DIALOG_FADE_MS = 400; // 페이드아웃 시간
// const PREVIEW_DOTS = true; // 멀리 있어도 '...' 프리뷰 표시 여부

// let isInDialogMode = false;
// let dialogTargetRotation = 0;
// let dialogStartTime = 0;
// let activeNpc = null; // 대화 및 말풍선/입모션의 대상 NPC
// let isTyping = false;
// let typingIndex = 0;
// let typingSpeed = 130; // ms per character (조금 더 빠르게)
// let typingStartTime = 0;
// let originalNpcScale = 1.0;
// let lastTypingTime = 0; // 마지막 타이핑 시간
// let pauseStartTime = 0; // 일시정지 시작 시간
// let isPaused = false; // 일시정지 상태
// let startDelayStartMs = 0; // 시작 지연 타이머

// // 종료 상태 플래그
// let isConversationEnding = false;

// function updateInteraction(delta) {
//   const playerPos = camera.position;
//   // 최근접 NPC 탐색
//   let nearest = npcs[0];
//   let nearestDist = Infinity;
//   for (const n of npcs) {
//     const d = playerPos.distanceTo(n.position);
//     if (d < nearestDist) { nearestDist = d; nearest = n; }
//   }
//   const distance = nearestDist;

//   console.log("거리:", distance.toFixed(2));

//   const within = distance < INTERACT_DISTANCE;
//   setInteractVisible(within);

//   // 대화 모드가 아닐 때만 자동 회전
//   if (!isInDialogMode && distance < AUTO_FACE_DISTANCE) {
//     console.log("자동 회전 중!");
//     const dx = playerPos.x - nearest.position.x;
//     const dz = playerPos.z - nearest.position.z;
//     const targetYaw = Math.atan2(dx, dz);
//     const currentYaw = nearest.rotation.y;
//     let deltaYaw = targetYaw - currentYaw;
    
//     // 각도 차이를 -π ~ π 범위로 정규화
//     while (deltaYaw > Math.PI) deltaYaw -= 2 * Math.PI;
//     while (deltaYaw < -Math.PI) deltaYaw += 2 * Math.PI;
    
//     const turnSpeed = 2.5;
//     const newYaw = currentYaw + Math.max(Math.min(deltaYaw, turnSpeed * delta), -turnSpeed * delta);
//     nearest.rotation.y = newYaw;
//   }

//   // 대화 모드일 때 부드러운 회전 애니메이션
//   if (isInDialogMode && activeNpc) {
//     const elapsed = clock.getElapsedTime() - dialogStartTime;
//     if (elapsed > 0.2) { // 200ms 지연 후 시작
//       const progress = Math.min((elapsed - 0.2) / 0.8, 1); // 0.8초 동안 회전
//       const easeOut = 1 - Math.pow(1 - progress, 3); // ease-out 곡선
      
//       // 현재 회전과 목표 회전 사이를 부드럽게 보간
//       const currentYaw = activeNpc.rotation.y;
//       let deltaYaw = dialogTargetRotation - currentYaw;
      
//       // 각도 차이를 -π ~ π 범위로 정규화
//       while (deltaYaw > Math.PI) deltaYaw -= 2 * Math.PI;
//       while (deltaYaw < -Math.PI) deltaYaw += 2 * Math.PI;
      
//       // 부드러운 회전 적용 (속도 증가)
//       activeNpc.rotation.y += deltaYaw * easeOut * 0.8;
      
//       console.log("대화 모드 회전:", progress.toFixed(2), "deltaYaw:", deltaYaw.toFixed(3), "현재:", currentYaw.toFixed(3), "목표:", dialogTargetRotation.toFixed(3));
      
//       if (progress >= 1) {
//         isInDialogMode = false;
//         console.log("대화 모드 종료");
//       }
//     }
//   }

//   // 3D 말풍선 위치 업데이트
//   if (!dialog.classList.contains("hidden")) {
//     updateDialogPosition();
//   }
  
//   // 타이핑/프리뷰/라인 전환은 대화가 열려 있을 때만 동작
//   if (isDialogOpen) {
//     const now = clock.getElapsedTime() * 1000;
//     const elapsed = now - typingStartTime; // ms 기준 통일
//     const fullText = dialogQueue[currentLineIndex] ?? "";

//     // 0) 시작 지연: 지연 동안엔 프리뷰 표기만
//     if (now - startDelayStartMs < START_DELAY_MS) {
//       isPreviewing = true;
//       dialogText.textContent = PREVIEW_TEXT;
//       return; // 아직 타이핑 시작 안 함
//     }
//     // 지연이 끝났으면 타이핑 활성화
//     if (!isTyping && !isLineHold && !isLineGap && currentLineIndex < dialogQueue.length) {
//       if (!isConversationEnding) {
//         isTyping = true;
//         // 타이핑 시작 기준으로 lastTypingTime 재설정(상대 시간)
//         lastTypingTime = (now - typingStartTime) - typingSpeed;
//       }
//     }

//     // 1) 거리 프리뷰: 멀어지면 언제든 '. . .' 로 (공간+시간 히스테리시스)
//     if (PREVIEW_DOTS) {
//       const distance = camera.position.distanceTo((activeNpc||nearest).position);
//       const bubble = dialog.querySelector('.bubble');
//       if (bubble) {
//         const nowMs = now;
//         let wantPreview = isPreviewing;
//         if (!isPreviewing && distance > BUBBLE_HIDE_DISTANCE + PREVIEW_HYSTERESIS) {
//           wantPreview = true;
//         } else if (isPreviewing && distance < BUBBLE_HIDE_DISTANCE - PREVIEW_HYSTERESIS) {
//           wantPreview = false;
//         }
//         // 시간 히스테리시스: 상태 변경은 일정 시간 유지된 후에 확정
//         if (wantPreview !== isPreviewing) {
//           if (previewSwitchDueMs === 0) previewSwitchDueMs = nowMs + PREVIEW_STABLE_MS;
//           if (nowMs >= previewSwitchDueMs) {
//             isPreviewing = wantPreview;
//             previewSwitchDueMs = 0;
//           }
//         } else {
//           previewSwitchDueMs = 0;
//         }
//         if (isPreviewing) dialogText.textContent = PREVIEW_TEXT;
//       }
//     }

//     // 프리뷰보다 더 멀면 말풍선 자체를 숨김(히스테리시스 + 안정 시간)
//     if (VANISH_DOTS) {
//       const distance = camera.position.distanceTo(npc.position);
//       const bubble = dialog.querySelector('.bubble');
//       if (bubble) {
//         const nowMs = now;
//         let wantVanish = isBubbleVanished;
//         if (!isBubbleVanished && distance > BUBBLE_VANISH_DISTANCE + VANISH_HYSTERESIS) {
//           wantVanish = true;
//         } else if (isBubbleVanished && distance < BUBBLE_VANISH_DISTANCE - VANISH_HYSTERESIS) {
//           wantVanish = false;
//         }
//         if (wantVanish !== isBubbleVanished) {
//           if (vanishSwitchDueMs === 0) vanishSwitchDueMs = nowMs + VANISH_STABLE_MS;
//           if (nowMs >= vanishSwitchDueMs) {
//             isBubbleVanished = wantVanish;
//             vanishSwitchDueMs = 0;
//             if (isBubbleVanished) {
//               // 페이드아웃 후 숨김(프리뷰/타이핑 상태는 유지)
//               bubble.style.transition = `opacity 0.25s ease-out, transform 0.25s ease-out`;
//               bubble.style.opacity = '0';
//               setTimeout(() => {
//                 if (isBubbleVanished) bubble.style.display = 'none';
//               }, 260);
//             } else {
//               // 다시 보이게
//               bubble.style.display = 'flex';
//               requestAnimationFrame(() => {
//                 bubble.style.transition = `opacity 0.25s ease-out, transform 0.25s ease-out`;
//                 bubble.style.opacity = '1';
//               });
//             }
//           }
//         } else {
//           vanishSwitchDueMs = 0;
//         }
//       }
//     }

//     // 2) 타이핑/단계 전환 로직
//     if (isTyping) {
//       if (typingIndex < fullText.length) {
//         const currentChar = fullText[typingIndex];
//         if (currentChar === " ") {
//           if (!isPaused) { isPaused = true; pauseStartTime = elapsed; }
//           if (elapsed - pauseStartTime >= 600) { typingIndex++; isPaused = false; lastTypingTime = elapsed; }
//         } else {
//           if (!isPaused) {
//             const timeSinceLastChar = elapsed - lastTypingTime;
//             if (timeSinceLastChar >= typingSpeed) { typingIndex++; lastTypingTime = elapsed; }
//           }
//         }
//         let displayText = ""; for (let i = 0; i < typingIndex; i++) displayText += fullText[i];
//         if (!isPreviewing) dialogText.textContent = displayText; // 프리뷰 중엔 덮어쓰지 않음
//       }
//       if (typingIndex >= fullText.length) { const nowMs = now; if (!isLineHold && !isLineGap) { isLineHold = true; linePhaseStartMs = nowMs; } isTyping = false; }
//     } else {
//       if (isLineHold && now - linePhaseStartMs >= LINE_HOLD_MS) { isLineHold = false; isLineGap = true; linePhaseStartMs = now; dialogText.textContent = ""; }
//       if (isLineGap && now - linePhaseStartMs >= LINE_GAP_MS) {
//         isLineGap = false; typingIndex = 0; const elapsedNow = now - typingStartTime; lastTypingTime = elapsedNow - typingSpeed;
//         if (currentLineIndex + 1 < dialogQueue.length) { currentLineIndex++; isTyping = true; }
//         else { const bubble = dialog.querySelector('.bubble'); if (bubble && !isDialogFadingOut) { isDialogFadingOut = true; isConversationEnding = true; currentLineIndex = dialogQueue.length; bubble.style.transition = `opacity ${DIALOG_FADE_MS}ms ease-out, transform .3s ease-out`; bubble.style.opacity = '0'; setTimeout(() => { bubble.style.display = 'none'; isDialogOpen = false; isDialogFadingOut = false; 
//               // 대화 상태 완전 종료
//               isTyping = false;
//               isLineHold = false;
//               isLineGap = false;
//               isPaused = false;
//               isPreviewing = false;
//               typingIndex = 0;
//               dialogQueue = [];
//               typingStartTime = 0;
//               startDelayStartMs = 0;
//               isConversationEnding = false;
//               // 입 모션 복원
//               (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
//               }, DIALOG_FADE_MS + 20); } }
//          // 모든 문장 종료 이후 입 모션 정지
//          (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
//        }
//      }
//    }

//   // 박스 크기 애니메이션 (입 모션)
//   if (!isPreviewing && (isTyping || isPaused)) {
//     const elapsedMs = clock.getElapsedTime() * 1000 - typingStartTime;
//     const fullTextForMouth = dialogQueue[currentLineIndex] ?? "";

//     if (isTyping && !isPaused) {
//       const timeSinceLastChar = elapsedMs - lastTypingTime;
//       const charProgress = timeSinceLastChar / typingSpeed; // 0~1 범위

//       const currentChar = fullTextForMouth[typingIndex - 1];
//       const isActualText = currentChar && currentChar !== " " && currentChar !== "." && currentChar !== "," && currentChar !== "?" && currentChar !== "!";

//       if (isActualText && charProgress >= 0 && charProgress <= 0.5) {
//         const scale = 1.0 + 0.1 * Math.sin(charProgress * Math.PI / 0.5);
//         (activeNpc||nearest).scale.set(scale, scale, scale);
//         if (charProgress >= 0.1 && charProgress <= 0.2) {
//           let displayText = "";
//           for (let i = 0; i < typingIndex; i++) displayText += fullTextForMouth[i];
//           dialogText.textContent = displayText;
//         }
//       } else {
//         (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
//       }
//     } else if (isPaused) {
//       const pauseProgress = (elapsedMs - pauseStartTime) / 600; // 0~1 범위
//       if (pauseProgress >= 0 && pauseProgress <= 0.3) {
//         const scale = 1.0 + 0.08 * Math.sin(pauseProgress * Math.PI / 0.3);
//         (activeNpc||nearest).scale.set(scale, scale, scale);
//       } else {
//         (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
//       }
//     }
//   }
//   // 프리뷰 중일 때는 입 모션 정지(원래 크기 유지)
//   if (isPreviewing) {
//     (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
//   }

//   // 선택지 UI 위치 업데이트
//   updateChoicesPosition();
//   // 선택지 가시성 업데이트
//   updateChoicesVisibility(distance);
// }

// function updateDialogPosition() {
//   // 말풍선은 활성 NPC(대화 중) → 없으면 최근접 NPC 기준
//   let anchor = activeNpc;
//   if (!anchor) {
//     let minD = Infinity; let pick = npcs[0];
//     const cam = camera.position;
//     for (const n of npcs) {
//       const d = cam.distanceTo(n.position);
//       if (d < minD) { minD = d; pick = n; }
//     }
//     anchor = pick;
//   }
//   const npcPos = anchor.position.clone();
//   const cardHeight = (typeof npcHeight !== 'undefined' ? npcHeight : 2.0);
//   // 스케일과 무관한 고정 머리 높이 기준(메쉬의 원래 높이 사용)
//   const headWorld = new THREE.Vector3(npcPos.x, npcPos.y + cardHeight + BUBBLE_WORLD_OFFSET, npcPos.z);

//   const bubble = dialog.querySelector('.bubble');
//   if (!bubble) return;

//   // 화면 좌표로 투영
//   const screenPos = headWorld.clone().project(camera);
//   if (screenPos.z >= 1) { bubble.style.display = 'none'; return; }

//   const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
//   const yBottom = (-screenPos.y * 0.5 + 0.5) * window.innerHeight; // 말풍선 바닥(머리 위치를 투영)

//   // 크기 스케일(거리 기반 + 히스테리시스)
//   let scale = 1.0;
//   if (BUBBLE_SCALE_WITH_DISTANCE) {
//     const dist = camera.position.distanceTo(anchor.position);
//     const targetScale = THREE.MathUtils.clamp(BUBBLE_BASE_DIST / dist, BUBBLE_MIN_SCALE, BUBBLE_MAX_SCALE);
//     const isGettingCloser = targetScale > bubbleScaleState;
//     const lerpAlpha = isGettingCloser ? 0.35 : 0.12;
//     bubbleScaleState = THREE.MathUtils.lerp(bubbleScaleState, targetScale, lerpAlpha);
//     scale = bubbleScaleState;
//   }

//   const baseW = 150, baseH = 60;
//   bubble.style.width = `${baseW}px`;
//   bubble.style.height = `${baseH}px`;

//   // 바닥 y를 오프셋(스케일 반영)으로 이동 후, 화면 하단 클램프
//   const effectiveOffsetPx = BUBBLE_BOTTOM_OFFSET_PX * Math.max(scale, 0.6);
//   let yBottomWithOffset = yBottom - effectiveOffsetPx;
//   // NPC 머리 기준 최대 하강치(거리-보간)로 추가 제한
//   const distForClamp = camera.position.distanceTo(anchor.position);
//   const t2 = THREE.MathUtils.clamp(
//     (distForClamp - BUBBLE_BOTTOM_LIMIT_NEAR_DIST) / (BUBBLE_BOTTOM_LIMIT_FAR_DIST - BUBBLE_BOTTOM_LIMIT_NEAR_DIST),
//     0, 1
//   );
//   const maxDownPx = THREE.MathUtils.lerp(
//     BUBBLE_MAX_DOWN_FROM_HEAD_NEAR_PX,
//     BUBBLE_MAX_DOWN_FROM_HEAD_FAR_PX,
//     t2
//   );
//   const maxBottomFromHead = yBottom + maxDownPx; // 머리에서 아래로 최대 하강치
//   yBottomWithOffset = Math.min(yBottomWithOffset, maxBottomFromHead);
//   // 거리 기반 하한 비율 보간(near~far)
//   const t = THREE.MathUtils.clamp(
//     (distForClamp - BUBBLE_BOTTOM_LIMIT_NEAR_DIST) / (BUBBLE_BOTTOM_LIMIT_FAR_DIST - BUBBLE_BOTTOM_LIMIT_NEAR_DIST),
//     0,
//     1
//   );
//   // 가깝고 멀 때 모두 NPC 머리 기준에서 너무 멀어지지 않도록 스케일 보정(멀수록 약간만 완화)
//   const bottomRatio = THREE.MathUtils.lerp(
//     BUBBLE_BOTTOM_LIMIT_NEAR_RATIO,
//     BUBBLE_BOTTOM_LIMIT_FAR_RATIO,
//     t
//   );
//   const maxBottomPx = window.innerHeight * bottomRatio;
//   const clampedBottom = Math.min(yBottomWithOffset, maxBottomPx);

//   bubble.style.left = `${x}px`;
//   // translateY(-100%)이므로 top은 "바닥 y"로 설정하면 자동으로 위로 한 높이만큼 올라감
//   bubble.style.top = `${clampedBottom}px`;
//   bubble.style.transform = `translate(-50%, -100%) scale(${scale})`;
//   bubble.style.display = 'flex';

//   if (isPreviewing) {
//     dialogText.style.fontSize = `${PREVIEW_FONT_PX}px`;
//   } else {
//     const scaledFont = BUBBLE_TEXT_BASE_PX * Math.min(scale, 1.4);
//     const clampedFont = THREE.MathUtils.clamp(Math.round(scaledFont), BUBBLE_TEXT_MIN_PX, BUBBLE_TEXT_MAX_PX);
//     dialogText.style.fontSize = `${clampedFont}px`;
//   }
// }

// function rotateNpc180() {
//   console.log("rotateNpc180 호출됨!");
  
//   // 대화 모드 시작
//   isInDialogMode = true;
//   dialogStartTime = clock.getElapsedTime();
  
//   // 목표 회전 각도 계산 (플레이어를 향해)
//   const playerPos = camera.position;
//   // 대화 대상 선택: 활성 NPC 없으면 최근접 NPC
//   if (!activeNpc) {
//     let best = npcs[0]; let bestD = Infinity;
//     for (const n of npcs) {
//       const d = playerPos.distanceTo(n.position);
//       if (d < bestD) { bestD = d; best = n; }
//     }
//     activeNpc = best;
//   }
//   const npcPos = activeNpc.position;
//   const dx = playerPos.x - npcPos.x;
//   const dz = playerPos.z - npcPos.z;
//   dialogTargetRotation = Math.atan2(dx, dz);
  
//   console.log("목표 회전 각도:", dialogTargetRotation.toFixed(3));
// }

// function openDialog(text) {
//   // 항상 상태 초기화(재시작 보장)
//   isTyping = false; // 지연이 끝나면 true로 전환
//   isLineHold = false;
//   isLineGap = false;
//   isDialogFadingOut = false;
//   typingIndex = 0;
//   typingStartTime = clock.getElapsedTime() * 1000; // ms 기준
//   lastTypingTime = -typingSpeed; // 상대시간 기준 첫 글자 즉시
//   isPaused = false;
//   startDelayStartMs = typingStartTime; // 지연 시작 시각

//   dialog.classList.remove("hidden");
//   isDialogOpen = true;
  
//   // 입력 파싱
//   if (Array.isArray(text)) {
//     dialogQueue = text.filter(t => typeof t === 'string');
//   } else if (typeof text === 'string') {
//     if (text.includes(',')) dialogQueue = text.split(',').map(s => s.trim()).filter(Boolean);
//     else dialogQueue = [text];
//   } else {
//     dialogQueue = ["..."];
//   }
//   currentLineIndex = 0;
//   dialogText.textContent = "";
  
//   // 말풍선 표시 애니메이션 준비
//   const bubble = dialog.querySelector('.bubble');
//   if (bubble) {
//     bubble.style.display = 'none';
//     bubble.style.opacity = '0';
//     bubble.style.transition = 'none';
//     updateDialogPosition();
//     setTimeout(() => {
//       bubble.style.display = 'flex';
//       requestAnimationFrame(() => {
//         bubble.style.transition = 'opacity 0.3s ease-out, transform 0.3s ease-out';
//         bubble.style.opacity = '1';
//       });
//     }, 10);
//   }
//   console.log("대화 준비: 시작 지연", START_DELAY_MS, 'ms');
// }

// function closeDialog() {
//   dialog.classList.add("hidden");
//   isDialogOpen = false;
// }

// // 유틸: 대화 상태 리셋(강제 종료)
// function resetDialog() {
//   isTyping = false;
//   isLineHold = false;
//   isLineGap = false;
//   isDialogFadingOut = false;
//   typingIndex = 0;
//   dialogQueue = [];
//   const bubble = dialog.querySelector('.bubble');
//   if (bubble) {
//     bubble.style.transition = 'none';
//     bubble.style.opacity = '0';
//     bubble.style.display = 'none';
//   }
//   isDialogOpen = false;
// }


// // 공통 대사 설정(원하는 대사 배열로 수정)
// const DIALOG_LINES = [
//   "안녕하세요. 오늘 날씨가 참 좋네요.",
//   "잠깐 산책이라도 하실래요?",
//   "카페에서 차 한 잔 하며 이야기 나눠도 좋아요."
// ];
// interactBtn.addEventListener("click", () => {
//   resetDialog();
//   rotateNpc180();
//   openDialog(DIALOG_LINES);
// });

// document.addEventListener("keydown", (e) => {
//   if (e.code === "KeyE" && showInteract) {
//     resetDialog();
//     rotateNpc180();
//     openDialog(DIALOG_LINES);
//   }
// });







// // interactBtn.addEventListener("click", () => {
// //   if (isDialogOpen) return;
// //   rotateNpc180();
// //   openDialog(["안녕하세요", "반갑습니다"]);
// // });

// // document.addEventListener("keydown", (e) => {
// //   if (e.code === "KeyE" && showInteract) {
// //     if (!isDialogOpen) {
// //       rotateNpc180();
// //       openDialog(["안녕하세요", "반갑습니다"]);
// //     }
// //   }
// // });

// if (dialogClose) {
//   dialogClose.addEventListener("click", closeDialog);
// }

// // 선택지 UI 참조
// const choicesEl = document.getElementById('choices');
// const choiceTalkBtn = document.getElementById('choiceTalk');
// const choiceExitBtn = document.getElementById('choiceExit');

// // '대화하기' 클릭 → 대화 시작
// if (choiceTalkBtn) {
//   choiceTalkBtn.addEventListener('click', () => {
//     resetDialog();
//     rotateNpc180();
//     openDialog(DIALOG_LINES);
//     choicesEl?.classList.add('hidden');
//   });
// }

// function updateChoicesPosition() {
//   if (!choicesEl) return;
//   // NPC 하단 중앙에 배치 (사진처럼 패널 아래쪽 중앙)
//   const cardHeight = (typeof npcHeight !== 'undefined' ? npcHeight : 2.0);

//   // NPC 패널의 하단 쪽(약 15~20% 높이) 지점을 앵커로 사용합니다.
//   // 최근접 NPC 기준으로 버튼 위치
//   let anchor = npcs[0];
//   let minD = Infinity;
//   const cam = camera.position;
//   for (const n of npcs) {
//     const d = cam.distanceTo(n.position);
//     if (d < minD) { minD = d; anchor = n; }
//   }
//   const anchorWorld = anchor.position.clone().add(new THREE.Vector3(0, cardHeight * 0.18, 0));
//   const screenPos = anchorWorld.clone().project(camera);
//   if (screenPos.z >= 1) { choicesEl.classList.add('hidden'); return; }

//   const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
//   const y = (-screenPos.y * 0.5 + 0.5) * window.innerHeight;

//   if (choiceTalkBtn) {
//     choiceTalkBtn.style.left = `${x}px`;
//     choiceTalkBtn.style.top = `${y}px`;
//     choiceTalkBtn.style.transform = 'translate(-50%, -50%)';
//   }
// }

// function updateChoicesVisibility(distance) {
//   if (!choicesEl) return;
//   const shouldShow = distance < INTERACT_DISTANCE && !isDialogOpen;
//   const btn = choiceTalkBtn;
//   if (!btn) return;
//   if (shouldShow) {
//     // 처음 보일 때도 자연스럽게 페이드/슬라이드 인
//     choicesEl.classList.remove('hidden');
//     requestAnimationFrame(() => {
//       btn.classList.add('is-visible');
//     });
//   } else {
//     // 페이드 아웃 후 숨김
//     btn.classList.remove('is-visible');
//     // transition 시간보다 약간 길게 대기 후 hidden 처리
//     setTimeout(() => {
//       if (!btn.classList.contains('is-visible')) {
//         choicesEl.classList.add('hidden');
//       }
//     }, 300);
//   }
// }

// // 조준점 기반 선택지 hover/활성화
// function updateReticleHover() {
//   if (!choicesEl || choicesEl.classList.contains('hidden')) return null;
//   const centerX = window.innerWidth / 2;
//   const centerY = window.innerHeight / 2;
//   const nodes = [choiceTalkBtn];
//   let active = null;
//   nodes.forEach((btn) => {
//     if (!btn || btn.offsetParent === null) return; // 표시되지 않으면 skip
//     const rect = btn.getBoundingClientRect();
//     const hit = centerX >= rect.left && centerX <= rect.right && centerY >= rect.top && centerY <= rect.bottom;
//     if (hit) { btn.classList.add('hover'); active = btn; }
//     else btn.classList.remove('hover');
//   });
//   return active;
// }

// // 키/마우스 활성화
// document.addEventListener('keydown', (e) => {
//   // 대화 시작은 Enter만 허용 (Space=점프, E 제거)
//   if (e.code === 'Enter') {
//     const active = updateReticleHover();
//     if (active) { active.click(); return; }
//     // 선택지가 없으면 E키 기본 동작으로 대화 시작
//     if (!isDialogOpen) {
//       resetDialog();
//       rotateNpc180();
//       openDialog(DIALOG_LINES);
//     }
//   }
// });

// // 마우스 클릭(좌클릭)로도 조준점 대상 실행
// document.addEventListener('mousedown', (e) => {
//   if (e.button !== 0) return; // 좌클릭만
//   const active = updateReticleHover();
//   if (active) active.click();
// });

// // 포인터 디바이스(터치 포함) 대응
// document.addEventListener('pointerdown', (e) => {
//   if (e.button && e.button !== 0) return;
//   const active = updateReticleHover();
//   if (active) active.click();
// });

// // Resize
// function onResize() {
//   camera.aspect = window.innerWidth / window.innerHeight;
//   camera.updateProjectionMatrix();
//   renderer.setSize(window.innerWidth, window.innerHeight);
// }
// window.addEventListener("resize", onResize);

// // Main loop
// function gameLoop() {
//   const delta = clock.getDelta();
//   updatePlayer(delta);
// // 단일 NPC 전역 로직으로 복원
//   updateInteraction(delta);
//   // 가장 가까운 NPC를 기준으로 대화하기 버튼 가시성/위치 업데이트
//   let nearest = npcs[0];
//   let nearestDist = Infinity;
//   const cam = camera.position;
//   for (const n of npcs) {
//     const d = cam.distanceTo(n.position);
//     if (d < nearestDist) { nearestDist = d; nearest = n; }
//   }
//   if (choicesEl && choiceTalkBtn) {
//     if (nearestDist < INTERACT_DISTANCE) {
//       choicesEl.classList.remove('hidden');
//       choiceTalkBtn.classList.add('is-visible');
//       showInteract = true;
//     } else {
//       choiceTalkBtn.classList.remove('is-visible');
//       setTimeout(() => { if (!choiceTalkBtn.classList.contains('is-visible')) choicesEl.classList.add('hidden'); }, 280);
//       showInteract = false;
//     }
//     // 위치는 기존 함수가 최근접 NPC 기준으로 계산
//     updateChoicesPosition();
//   }
//   updateReticleHover();
//   renderer.render(scene, camera);
//   requestAnimationFrame(gameLoop);
// }

// console.log("게임 시작!");
// alignNpcToSunAndPlacePlayer();
// // spawnExtraNpcs(); // 다중 NPC 비활성화
// gameLoop();



























// import * as THREE from "three";
// import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";
// import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
// import { EXRLoader } from "three/addons/loaders/EXRLoader.js";

// console.log("스크립트 로드됨");

// const scene = new THREE.Scene();
// scene.background = new THREE.Color(0xffffff); // 초기값, 이후 하늘 적용 시 대체됨

// const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 5000);
// camera.position.set(0, 1.6, 5);

// const renderer = new THREE.WebGLRenderer({ antialias: true });
// renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
// renderer.setSize(window.innerWidth, window.innerHeight);
// renderer.shadowMap.enabled = true;
// renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// document.body.appendChild(renderer.domElement);

// // Lights
// const hemi = new THREE.HemisphereLight(0xbfd9ff, 0x3a3a47, 0.9); // 하늘/지면색 톤 조정
// scene.add(hemi);
// const dir = new THREE.DirectionalLight(0xffffff, 1);
// dir.position.set(5, 10, 2);
// dir.castShadow = true;
// dir.shadow.mapSize.width = 2048;
// dir.shadow.mapSize.height = 2048;
// dir.shadow.camera.near = 0.5;
// dir.shadow.camera.far = 100;
// dir.shadow.camera.top = 30;
// dir.shadow.camera.bottom = -30;
// dir.shadow.camera.left = -30;
// dir.shadow.camera.right = 30;
// scene.add(dir);

// // Ground
// const GROUND_SIZE_X = 4000; // 넓은 평면으로 가장자리 라인 방지
// const GROUND_SIZE_Z = 4000;
// const groundGeo = new THREE.PlaneGeometry(GROUND_SIZE_X, GROUND_SIZE_Z, 1, 1);
// // aoMap 사용을 위해 uv2 복제
// if (groundGeo.attributes.uv) {
//   groundGeo.setAttribute('uv2', new THREE.BufferAttribute(groundGeo.attributes.uv.array, 2));
// }
// const groundMat = new THREE.MeshStandardMaterial({ color: 0x2b334a, roughness: 1, metalness: 0 });
// const ground = new THREE.Mesh(groundGeo, groundMat);
// ground.rotation.x = -Math.PI / 2;
// ground.receiveShadow = true;
// scene.add(ground);
// // 잔디 텍스처 적용 시도(로컬 → 폴백 순서)
// applyGrassTextureToGround();

// // 하늘 배경 적용(로컬 sky.*가 있으면 사용, 없으면 그라데이션 스카이돔)
// applySkyBackground();

// // NPC: 얇은 종이 이미지 카드
// const npcWidth = 2.0;
// const npcHeight = 2.0;
// const npcDepth = 0.02;

// const texLoader = new THREE.TextureLoader();
// const placeholderTex = makePaperTexture();
// placeholderTex.colorSpace = THREE.SRGBColorSpace;

// const frontMat = new THREE.MeshStandardMaterial({
//   map: placeholderTex,
//   transparent: true,
//   side: THREE.FrontSide
// });
// const backMat = new THREE.MeshStandardMaterial({ color: 0xf5f2e8, side: THREE.FrontSide });
// const sideMat = new THREE.MeshStandardMaterial({ color: 0xf0ede3 });

// // BoxMaterial 순서: +x, -x, +y, -y, +z(앞), -z(뒤)
// const npcGeo = new THREE.BoxGeometry(npcWidth, npcHeight, npcDepth);
// let npc = new THREE.Mesh(npcGeo, [sideMat, sideMat, sideMat, sideMat, frontMat, backMat]);
// npc.position.set(0, npcHeight / 2, -5);
// npc.castShadow = true;
// scene.add(npc);
// // 다중 NPC 및 컨트롤러 등록
// const npcs = [];
// // 컨트롤러 관련(복구 단계에서는 사용하지 않음)
// const controllers = [];

// npcs.push(npc);
// npc.dialogLines = [
//   "안녕하세요. 오늘 날씨가 참 좋네요.",
//   "잠깐 산책이라도 하실래요?",
//   "카페에서 차 한 잔 하며 이야기 나눠도 좋아요."
// ];
// /* class NpcController {
//   constructor(mesh, lines) {
//     this.mesh = mesh;
//     this.lines = Array.isArray(lines) && lines.length ? lines : [
//       "안녕하세요. 오늘 날씨가 참 좋네요.",
//       "잠깐 산책이라도 하실래요?",
//       "카페에서 차 한 잔 하며 이야기 나눠도 좋아요."
//     ];
//     const container = document.getElementById('dialog');
//     this.bubble = document.createElement('div');
//     this.bubble.className = 'bubble';
//     this.text = document.createElement('div');
//     this.text.className = 'text';
//     this.bubble.appendChild(this.text);
//     container.appendChild(this.bubble);
//     this.bubble.style.display = 'none';
//     this.bubble.style.opacity = '0';
//     this.bubbleScale = 1.0;
//     // state
//     this.rotating = false;
//     this.rotateStartTime = 0;
//     this.rotateTarget = 0;
//     this.isDialogOpen = false;
//     this.currentLineIndex = 0;
//     this.isTyping = false;
//     this.typingIndex = 0;
//     this.typingSpeed = 130;
//     this.typingStartTime = 0;
//     this.lastTypingTime = 0;
//     this.isPaused = false;
//     this.pauseStartTime = 0;
//     this.startDelayStartMs = 0;
//     this.isLineHold = false;
//     this.isLineGap = false;
//     this.linePhaseStartMs = 0;
//     this.isDialogFadingOut = false;
//     this.isConversationEnding = false;
//     this.isPreviewing = false;
//     this.previewSwitchDueMs = 0;
//   }
//   start() {
//     const container = document.getElementById('dialog');
//     container.classList.remove('hidden');
//     const cam = camera.position;
//     const dx = cam.x - this.mesh.position.x;
//     const dz = cam.z - this.mesh.position.z;
//     this.rotateTarget = Math.atan2(dx, dz);
//     this.rotating = true;
//     this.rotateStartTime = clock.getElapsedTime();
//     this.isDialogOpen = true;
//     this.currentLineIndex = 0;
//     this.isTyping = false;
//     this.typingIndex = 0;
//     this.typingStartTime = clock.getElapsedTime() * 1000;
//     this.lastTypingTime = -this.typingSpeed;
//     this.isPaused = false;
//     this.startDelayStartMs = this.typingStartTime;
//     this.isLineHold = false;
//     this.isLineGap = false;
//     this.isDialogFadingOut = false;
//     this.isConversationEnding = false;
//     this.isPreviewing = false;
//     this.text.textContent = '';
//     this.bubble.style.display = 'flex';
//     requestAnimationFrame(() => { this.bubble.style.opacity = '1'; });
//   }
//   update(delta) {
//     const cam = camera.position;
//     const distance = cam.distanceTo(this.mesh.position);
//     // rotate idle
//     if (!this.rotating && !this.isDialogOpen && distance < AUTO_FACE_DISTANCE) {
//       const dx = cam.x - this.mesh.position.x;
//       const dz = cam.z - this.mesh.position.z;
//       const targetYaw = Math.atan2(dx, dz);
//       let dy = targetYaw - this.mesh.rotation.y;
//       while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
//       const turnSpeed = 2.5; this.mesh.rotation.y += Math.max(Math.min(dy, turnSpeed * delta), -turnSpeed * delta);
//     }
//     if (this.rotating) {
//       const elapsed = clock.getElapsedTime() - this.rotateStartTime;
//       if (elapsed > 0.2) {
//         const progress = Math.min((elapsed - 0.2) / 0.8, 1);
//         const easeOut = 1 - Math.pow(1 - progress, 3);
//         let dy = this.rotateTarget - this.mesh.rotation.y;
//         while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
//         this.mesh.rotation.y += dy * easeOut * 0.8;
//         if (progress >= 1) this.rotating = false;
//       }
//     }
//     // bubble pos/scale
//     this.updateBubblePosition();
//     if (!this.isDialogOpen) return;
//     const now = clock.getElapsedTime() * 1000;
//     const elapsed = now - this.typingStartTime;
//     const fullText = this.lines[this.currentLineIndex] ?? '';
//     if (now - this.startDelayStartMs < START_DELAY_MS) { this.isPreviewing = true; this.text.textContent = PREVIEW_TEXT; return; }
//     if (!this.isTyping && !this.isLineHold && !this.isLineGap && this.currentLineIndex < this.lines.length) {
//       if (!this.isConversationEnding) { this.isTyping = true; this.lastTypingTime = (now - this.typingStartTime) - this.typingSpeed; }
//     }
//     // preview
//     if (PREVIEW_DOTS) {
//       let want = this.isPreviewing;
//       if (!this.isPreviewing && distance > BUBBLE_HIDE_DISTANCE + PREVIEW_HYSTERESIS) want = true;
//       else if (this.isPreviewing && distance < BUBBLE_HIDE_DISTANCE - PREVIEW_HYSTERESIS) want = false;
//       if (want !== this.isPreviewing) { if (!this.previewSwitchDueMs) this.previewSwitchDueMs = now + PREVIEW_STABLE_MS; if (now >= this.previewSwitchDueMs) { this.isPreviewing = want; this.previewSwitchDueMs = 0; } } else { this.previewSwitchDueMs = 0; }
//       if (this.isPreviewing) this.text.textContent = PREVIEW_TEXT;
//     }
//     // typing
//     if (this.isTyping) {
//       if (this.typingIndex < fullText.length) {
//         const ch = fullText[this.typingIndex];
//         if (ch === ' ') {
//           if (!this.isPaused) { this.isPaused = true; this.pauseStartTime = elapsed; }
//           if (elapsed - this.pauseStartTime >= 600) { this.typingIndex++; this.isPaused = false; this.lastTypingTime = elapsed; }
//         } else {
//           if (!this.isPaused) { const since = elapsed - this.lastTypingTime; if (since >= this.typingSpeed) { this.typingIndex++; this.lastTypingTime = elapsed; } }
//         }
//         let display = ''; for (let i = 0; i < this.typingIndex; i++) display += fullText[i];
//         if (!this.isPreviewing) this.text.textContent = display;
//       }
//       if (this.typingIndex >= fullText.length) { if (!this.isLineHold && !this.isLineGap) { this.isLineHold = true; this.linePhaseStartMs = now; } this.isTyping = false; }
//     } else {
//       if (this.isLineHold && now - this.linePhaseStartMs >= LINE_HOLD_MS) { this.isLineHold = false; this.isLineGap = true; this.linePhaseStartMs = now; this.text.textContent = ''; }
//       if (this.isLineGap && now - this.linePhaseStartMs >= LINE_GAP_MS) {
//         this.isLineGap = false; this.typingIndex = 0; const eNow = now - this.typingStartTime; this.lastTypingTime = eNow - this.typingSpeed;
//         if ((this.currentLineIndex + 1) < this.lines.length) { this.currentLineIndex++; this.isTyping = true; }
//         else { if (!this.isDialogFadingOut) { this.isDialogFadingOut = true; this.isConversationEnding = true; this.currentLineIndex = this.lines.length; this.bubble.style.transition = `opacity ${DIALOG_FADE_MS}ms ease-out, transform .3s ease-out`; this.bubble.style.opacity = '0'; setTimeout(() => { this.bubble.style.display = 'none'; this.isDialogOpen = false; this.isDialogFadingOut = false; this.isTyping = false; this.isLineHold = false; this.isLineGap = false; this.isPaused = false; this.isPreviewing = false; this.typingIndex = 0; this.typingStartTime = 0; this.startDelayStartMs = 0; this.isConversationEnding = false; this.mesh.scale.set(1,1,1); }, DIALOG_FADE_MS + 20); } this.mesh.scale.set(1,1,1); }
//       }
//     }
//     // mouth
//     if (!this.isPreviewing && (this.isTyping || this.isPaused)) {
//       const elapsedMs = now - this.typingStartTime;
//       const mouthText = this.lines[this.currentLineIndex] ?? '';
//       if (this.isTyping && !this.isPaused) {
//         const since = elapsedMs - this.lastTypingTime; const prog = since / this.typingSpeed; const cur = mouthText[this.typingIndex - 1]; const isText = cur && cur !== ' ' && cur !== '.' && cur !== ',' && cur !== '?' && cur !== '!'; if (isText && prog >= 0 && prog <= 0.5) { const scale = 1.0 + 0.1 * Math.sin(prog * Math.PI / 0.5); this.mesh.scale.set(scale, scale, scale); } else { this.mesh.scale.set(1,1,1); }
//       } else if (this.isPaused) {
//         const p = (elapsedMs - this.pauseStartTime) / 600; if (p >= 0 && p <= 0.3) { const s = 1.0 + 0.08 * Math.sin(p * Math.PI / 0.3); this.mesh.scale.set(s, s, s); } else { this.mesh.scale.set(1,1,1); }
//       }
//     } else {
//       this.mesh.scale.set(1,1,1);
//     }
//   }
//   updateBubblePosition() {
//     const npcPos = this.mesh.position.clone();
//     const cardHeight = (typeof npcHeight !== 'undefined' ? npcHeight : 2.0);
//     const headWorld = new THREE.Vector3(npcPos.x, npcPos.y + cardHeight + BUBBLE_WORLD_OFFSET, npcPos.z);
//     const screenPos = headWorld.clone().project(camera);
//     if (screenPos.z >= 1) { this.bubble.style.display = 'none'; return; }
//     const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
//     const yBottom = (-screenPos.y * 0.5 + 0.5) * window.innerHeight;
//     let scale = 1.0;
//     if (BUBBLE_SCALE_WITH_DISTANCE) {
//       const dist = camera.position.distanceTo(this.mesh.position);
//       const targetScale = THREE.MathUtils.clamp(BUBBLE_BASE_DIST / dist, BUBBLE_MIN_SCALE, BUBBLE_MAX_SCALE);
//       const isGettingCloser = targetScale > this.bubbleScale;
//       const lerpAlpha = isGettingCloser ? 0.35 : 0.12;
//       this.bubbleScale = THREE.MathUtils.lerp(this.bubbleScale, targetScale, lerpAlpha);
//       scale = this.bubbleScale;
//     }
//     const effectiveOffsetPx = BUBBLE_BOTTOM_OFFSET_PX * Math.max(scale, 0.6);
//     let yBottomWithOffset = yBottom - effectiveOffsetPx;
//     const distForClamp = camera.position.distanceTo(this.mesh.position);
//     const t2 = THREE.MathUtils.clamp((distForClamp - BUBBLE_BOTTOM_LIMIT_NEAR_DIST) / (BUBBLE_BOTTOM_LIMIT_FAR_DIST - BUBBLE_BOTTOM_LIMIT_NEAR_DIST), 0, 1);
//     const maxDownPx = THREE.MathUtils.lerp(BUBBLE_MAX_DOWN_FROM_HEAD_NEAR_PX, BUBBLE_MAX_DOWN_FROM_HEAD_FAR_PX, t2);
//     const maxBottomFromHead = yBottom + maxDownPx;
//     yBottomWithOffset = Math.min(yBottomWithOffset, maxBottomFromHead);
//     const t = THREE.MathUtils.clamp((distForClamp - BUBBLE_BOTTOM_LIMIT_NEAR_DIST) / (BUBBLE_BOTTOM_LIMIT_FAR_DIST - BUBBLE_BOTTOM_LIMIT_NEAR_DIST), 0, 1);
//     const bottomRatio = THREE.MathUtils.lerp(BUBBLE_BOTTOM_LIMIT_NEAR_RATIO, BUBBLE_BOTTOM_LIMIT_FAR_RATIO, t);
//     const maxBottomPx = window.innerHeight * bottomRatio;
//     const clampedBottom = Math.min(yBottomWithOffset, maxBottomPx);
//     this.bubble.style.left = `${x}px`;
//     this.bubble.style.top = `${clampedBottom}px`;
//     this.bubble.style.transform = `translate(-50%, -100%) scale(${scale})`;
//   }
// } */
// // 기본 NPC 컨트롤러 생성(기본 1명)
// // const baseController = new NpcController(npc, npc.dialogLines);
// // controllers.push(baseController);

// // 개별 NPC 업데이트(회전/타이핑/프리뷰/사라짐/입모션)
// function updateNpc(targetNpc, s, delta) {
//   const playerPos = camera.position;
//   const distance = playerPos.distanceTo(targetNpc.position);

//   // 자동 회전(대화 중이 아닐 때 가까우면 살짝 바라보기)
//   if (!s.rotating && !s.isDialogOpen && distance < AUTO_FACE_DISTANCE) {
//     const dx = playerPos.x - targetNpc.position.x;
//     const dz = playerPos.z - targetNpc.position.z;
//     const targetYaw = Math.atan2(dx, dz);
//     let deltaYaw = targetYaw - targetNpc.rotation.y;
//     while (deltaYaw > Math.PI) deltaYaw -= 2 * Math.PI;
//     while (deltaYaw < -Math.PI) deltaYaw += 2 * Math.PI;
//     const turnSpeed = 2.5;
//     targetNpc.rotation.y += Math.max(Math.min(deltaYaw, turnSpeed * delta), -turnSpeed * delta);
//   }

//   // 대화 시작 시 회전 애니메이션
//   if (s.rotating) {
//     const elapsed = clock.getElapsedTime() - s.rotateStartTime;
//     if (elapsed > 0.2) {
//       const progress = Math.min((elapsed - 0.2) / 0.8, 1);
//       const easeOut = 1 - Math.pow(1 - progress, 3);
//       let deltaYaw = s.rotateTarget - targetNpc.rotation.y;
//       while (deltaYaw > Math.PI) deltaYaw -= 2 * Math.PI;
//       while (deltaYaw < -Math.PI) deltaYaw += 2 * Math.PI;
//       targetNpc.rotation.y += deltaYaw * easeOut * 0.8;
//       if (progress >= 1) s.rotating = false;
//     }
//   }

//   // 말풍선 위치 갱신
//   updateNpcBubblePosition(targetNpc, s);

//   // 대화가 열려있지 않으면 종료
//   if (!s.isDialogOpen) return;

//   const now = clock.getElapsedTime() * 1000;
//   const elapsedMs = now - s.typingStartTime;
//   const fullText = s.lines[s.currentLineIndex] ?? '';

//   // 시작 지연 → 프리뷰
//   if (now - s.startDelayStartMs < START_DELAY_MS) {
//     s.isPreviewing = true;
//     s.text.textContent = PREVIEW_TEXT;
//     return;
//   }

//   // 타이핑 시작
//   if (!s.isTyping && !s.isLineHold && !s.isLineGap && s.currentLineIndex < s.lines.length) {
//     if (!s.isConversationEnding) {
//       s.isTyping = true;
//       s.lastTypingTime = (now - s.typingStartTime) - s.typingSpeed;
//     }
//   }

//   // 거리 프리뷰
//   if (PREVIEW_DOTS) {
//     let wantPreview = s.isPreviewing;
//     if (!s.isPreviewing && distance > BUBBLE_HIDE_DISTANCE + PREVIEW_HYSTERESIS) wantPreview = true;
//     else if (s.isPreviewing && distance < BUBBLE_HIDE_DISTANCE - PREVIEW_HYSTERESIS) wantPreview = false;
//     if (wantPreview !== s.isPreviewing) {
//       if (s.previewSwitchDueMs === 0) s.previewSwitchDueMs = now + PREVIEW_STABLE_MS;
//       if (now >= s.previewSwitchDueMs) { s.isPreviewing = wantPreview; s.previewSwitchDueMs = 0; }
//     } else s.previewSwitchDueMs = 0;
//     if (s.isPreviewing) s.text.textContent = PREVIEW_TEXT;
//   }

//   // 타이핑/라인 전환
//   if (s.isTyping) {
//     if (s.typingIndex < fullText.length) {
//       const currentChar = fullText[s.typingIndex];
//       if (currentChar === ' ') {
//         if (!s.isPaused) { s.isPaused = true; s.pauseStartTime = elapsedMs; }
//         if (elapsedMs - s.pauseStartTime >= 600) { s.typingIndex++; s.isPaused = false; s.lastTypingTime = elapsedMs; }
//       } else {
//         if (!s.isPaused) {
//           const sinceLast = elapsedMs - s.lastTypingTime;
//           if (sinceLast >= s.typingSpeed) { s.typingIndex++; s.lastTypingTime = elapsedMs; }
//         }
//       }
//       let display = '';
//       for (let i = 0; i < s.typingIndex; i++) display += fullText[i];
//       if (!s.isPreviewing) s.text.textContent = display;
//     }
//     if (s.typingIndex >= fullText.length) { if (!s.isLineHold && !s.isLineGap) { s.isLineHold = true; s.linePhaseStartMs = now; } s.isTyping = false; }
//   } else {
//     if (s.isLineHold && now - s.linePhaseStartMs >= LINE_HOLD_MS) { s.isLineHold = false; s.isLineGap = true; s.linePhaseStartMs = now; s.text.textContent = ''; }
//     if (s.isLineGap && now - s.linePhaseStartMs >= LINE_GAP_MS) {
//       s.isLineGap = false; s.typingIndex = 0; const eNow = now - s.typingStartTime; s.lastTypingTime = eNow - s.typingSpeed;
//       if ((s.currentLineIndex + 1) < s.lines.length) { s.currentLineIndex++; s.isTyping = true; }
//       else {
//         if (!s.isDialogFadingOut) {
//           s.isDialogFadingOut = true; s.isConversationEnding = true; s.currentLineIndex = s.lines.length;
//           s.bubble.style.transition = `opacity ${DIALOG_FADE_MS}ms ease-out, transform .3s ease-out`;
//           s.bubble.style.opacity = '0';
//           setTimeout(() => {
//             s.bubble.style.display = 'none'; s.isDialogOpen = false; s.isDialogFadingOut = false;
//             s.isTyping = false; s.isLineHold = false; s.isLineGap = false; s.isPaused = false; s.isPreviewing = false;
//             s.typingIndex = 0; s.typingStartTime = 0; s.startDelayStartMs = 0; s.isConversationEnding = false;
//             targetNpc.scale.set(1,1,1);
//           }, DIALOG_FADE_MS + 20);
//         }
//         targetNpc.scale.set(1,1,1);
//       }
//     }
//   }

//   // 입 모션
//   if (!s.isPreviewing && (s.isTyping || s.isPaused)) {
//     const timeSinceLast = elapsedMs - s.lastTypingTime;
//     if (s.isTyping && !s.isPaused) {
//       const charProgress = timeSinceLast / s.typingSpeed;
//       const curCh = (s.lines[s.currentLineIndex] ?? '')[s.typingIndex - 1];
//       const isText = curCh && curCh !== ' ' && curCh !== '.' && curCh !== ',' && curCh !== '?' && curCh !== '!';
//       if (isText && charProgress >= 0 && charProgress <= 0.5) {
//         const scale = 1.0 + 0.1 * Math.sin(charProgress * Math.PI / 0.5);
//         targetNpc.scale.set(scale, scale, scale);
//       } else {
//         targetNpc.scale.set(1,1,1);
//       }
//     } else if (s.isPaused) {
//       const pauseProgress = (elapsedMs - s.pauseStartTime) / 600;
//       if (pauseProgress >= 0 && pauseProgress <= 0.3) {
//         const scale = 1.0 + 0.08 * Math.sin(pauseProgress * Math.PI / 0.3);
//         targetNpc.scale.set(scale, scale, scale);
//       } else {
//         targetNpc.scale.set(1,1,1);
//       }
//     }
//   } else {
//     targetNpc.scale.set(1,1,1);
//   }
// }

// // 플레이어 시작 거리(요청: 조금 더 멀리)
// const PLAYER_START_DIST = 90;

// // NPC가 태양 방향(주광)으로 바라보도록 정렬하고, 그 방향 선상에 플레이어 시작점 배치
// function alignNpcToSunAndPlacePlayer() {
//   // 태양의 위치 벡터(조명 위치 기준) → 하늘 방향
//   const sunVec = dir.position.clone().normalize();
//   // NPC가 태양을 바라보도록 yaw 설정
//   const sunYaw = Math.atan2(sunVec.x, sunVec.z);
//   // 플레이어 쪽을 등지게(180도 더 회전)
//   npc.rotation.y = sunYaw + Math.PI;

//   // NPC 위치에서 태양 방향으로 일정 거리 떨어진 곳에 플레이어 시작
//   const startOffset = sunVec.clone().multiplyScalar(PLAYER_START_DIST);
//   const startPos = npc.position.clone().add(startOffset);
//   camera.position.set(startPos.x, playerHeight, startPos.z);
//   camera.lookAt(npc.position);
// }

// // 추가 NPC 스폰(요청: 빨주노초파남보 등 단색 패널)
// function spawnExtraNpcs() {
//   const colors = [
//     0xff3b30, // 빨강
//     // 2명만 테스트(빨강만 추가)
//   ];
//   const colorLines = [
//     ["빨강 NPC입니다.", "열정이 넘치죠!"]
//   ];
//   const radius = 18;
//   const baseY = npcHeight / 2;
//   colors.forEach((col, idx) => {
//     // 개별 머티리얼(앞/뒤 색, 옆면은 연한 회색)
//     const front = new THREE.MeshStandardMaterial({ color: col, side: THREE.FrontSide });
//     const back  = new THREE.MeshStandardMaterial({ color: col, side: THREE.FrontSide });
//     const side  = new THREE.MeshStandardMaterial({ color: 0xf0ede3 });
//     const m = [side, side, side, side, front, back];
//     const card = new THREE.Mesh(npcGeo, m);
//     const ang = (idx / colors.length) * Math.PI * 2;
//     card.position.set(Math.cos(ang) * radius, baseY, Math.sin(ang) * radius - 5);
//     card.castShadow = true;
//     // 원의 중심을 대략 (0, 0, -5) 근방에 두어 기본 NPC 주변에 배치
//     card.rotation.y = -ang + Math.PI; // 원의 중심을 바라보도록
//     scene.add(card);
//     npcs.push(card);
//     // 개별 대사 설정
//     card.dialogLines = colorLines[idx % colorLines.length];
//     const ctrl = new NpcController(card, card.dialogLines);
//     controllers.push(ctrl);
//   });
// }

// // src 폴더 내 이미지 자동 적용 (존재하는 첫 번째 파일 사용)
// loadFirstExistingTexture([
//   './src/npc.png.png',
//   './src/npc.png',
//   './src/npc.jpg',
//   './src/npc.jpeg',
//   './src/npc.webp'
// ]).then((res) => {
//   if (res) {
//     const { tex, path } = res;
//     tex.colorSpace = THREE.SRGBColorSpace;
//     frontMat.map = tex;
//     frontMat.needsUpdate = true;
//     console.log('NPC 텍스처 적용됨:', path);
//   } else {
//     console.warn('src 폴더에 npc 이미지가 없어 플레이스홀더 사용');
//   }
// });

// function makePaperTexture() {
//   const w = 256, h = 384;
//   const canvas = document.createElement('canvas');
//   canvas.width = w; canvas.height = h;
//   const ctx = canvas.getContext('2d');

//   // 바탕색
//   ctx.fillStyle = '#f7f4ea';
//   ctx.fillRect(0, 0, w, h);

//   // 은은한 세로 그라데이션
//   const grad = ctx.createLinearGradient(0, 0, 0, h);
//   grad.addColorStop(0, 'rgba(0,0,0,0.035)');
//   grad.addColorStop(1, 'rgba(255,255,255,0.0)');
//   ctx.fillStyle = grad;
//   ctx.fillRect(0, 0, w, h);

//   // 가장자리 질감 약간 추가
//   ctx.strokeStyle = 'rgba(0,0,0,0.06)';
//   ctx.lineWidth = 2;
//   ctx.strokeRect(1, 1, w - 2, h - 2);

//   return new THREE.CanvasTexture(canvas);
// }

// async function loadFirstExistingTexture(paths) {
//   for (const p of paths) {
//     try {
//       const tex = await new Promise((resolve, reject) => {
//         texLoader.load(p, resolve, undefined, reject);
//       });
//       return { tex, path: p };
//     } catch (_) {
//       // 다음 후보로 진행
//     }
//   }
//   return null;
// }

// // 잔디 텍스처 자동 적용
// async function applyGrassTextureToGround() {
//   // 선택: 색상 텍스처만 사용하고 PBR 보조맵(normal/roughness/ao/height)은 시도하지 않기
//   // 로그 404를 줄이고 간단한 잔디를 원할 때 false로 둡니다
//   const LOAD_OPTIONAL_PBR_MAPS = false;
//   // 후보 이름/확장자 목록(일반 PBR 명명 규칙 포함)
//   // 확장자 탐색 우선순위: 현재 프로젝트는 png가 많으므로 png를 먼저 시도해 404를 줄임
//   const exts = ['png','jpg','jpeg','webp'];
//   const make = (baseNames) => baseNames.flatMap(n => exts.map(e => `./src/textures/${n}.${e}`));

//   // 컬러 텍스처: 사용자 로컬(ambientCG Grass 008) → 폴백(원격)
//   const baseColorPaths = [
//     './src/textures/Grass008_2K-PNG_Color.png',
//     './src/textures/Grass008_1K-PNG_Color.png',
//     './src/textures/Grass008_2K-JPG_Color.jpg',
//     './src/textures/Grass008_1K-JPG_Color.jpg',
//     './src/textures/grass.png',
//     'https://threejs.org/examples/textures/terrain/grasslight-big.jpg'
//   ];
//   const normalPaths    = make([
//     'Grass01_1K_Normal','Grass01_2K_Normal','Grass01_Normal',
//     'Normal','normal','NormalGL','normalGL','NormalDX','normalDX',
//     'grass_normal','grass_norm'
//   ]);
//   const roughPaths     = make([
//     'Grass01_1K_Roughness','Grass01_2K_Roughness','Grass01_Roughness',
//     'Roughness','roughness','grass_roughness','grass_rough'
//   ]);
//   const aoPaths        = make([
//     'Grass01_1K_AO','Grass01_2K_AO','Grass01_AO',
//     'AO','ao','ambient_occlusion','ambientOcclusion','grass_ao'
//   ]);
//   const heightPaths    = make([
//     // 가장 일반적인 이름부터 시도
//     'Grass01_1K_Height','Grass01_2K_Height','Grass01_Height',
//     'grass_height','height','Height',
//     // displacement 계열은 프로젝트에 없을 수 있으니 후순위로 두어 404를 줄임
//     'displacement','Displacement'
//   ]);

//   const loadOne = async (paths) => {
//     for (const p of paths) {
//       try {
//         const t = await new Promise((resolve, reject) => texLoader.load(p, resolve, undefined, reject));
//         if (t) return t;
//       } catch (_) {}
//     }
//     return null;
//   };

//   // 기본 컬러(또는 단일 이미지) 우선 시도
//   const colorTex = await loadOne(baseColorPaths);
//   // ambientCG Grass 008 명칭 우선 추가
//   const normalCandidates = [
//     './src/textures/Grass008_2K-PNG_NormalDX.png',
//     './src/textures/Grass008_2K-PNG_NormalGL.png',
//     './src/textures/Grass008_1K-PNG_NormalDX.png',
//     './src/textures/Grass008_1K-PNG_NormalGL.png'
//   ];
//   const roughCandidates = [
//     './src/textures/Grass008_2K-PNG_Roughness.png',
//     './src/textures/Grass008_1K-PNG_Roughness.png'
//   ];
//   const aoCandidates = [
//     './src/textures/Grass008_2K-PNG_AmbientOcclusion.png',
//     './src/textures/Grass008_1K-PNG_AmbientOcclusion.png'
//   ];
//   const heightCandidates = [
//     './src/textures/Grass008_2K-PNG_Displacement.png',
//     './src/textures/Grass008_1K-PNG_Displacement.png'
//   ];

//   const normalTex = LOAD_OPTIONAL_PBR_MAPS ? (await loadOne(normalCandidates) || await loadOne(normalPaths)) : null;
//   const roughTex  = LOAD_OPTIONAL_PBR_MAPS ? (await loadOne(roughCandidates)  || await loadOne(roughPaths))  : null;
//   const aoTex     = LOAD_OPTIONAL_PBR_MAPS ? (await loadOne(aoCandidates)     || await loadOne(aoPaths))     : null;
//   const heightTex = LOAD_OPTIONAL_PBR_MAPS ? (await loadOne(heightCandidates) || await loadOne(heightPaths)) : null; // bump용 보조

//   if (!colorTex) {
//     console.warn('잔디 텍스처를 찾지 못해 기본 색상을 유지합니다.');
//     return;
//   }

//   // 공통 타일 반복 설정
//   const repeatX = GROUND_SIZE_X / 6;
//   const repeatZ = GROUND_SIZE_Z / 6;

//   const setRepeat = (t, isColor = false) => {
//     if (!t) return;
//     t.wrapS = t.wrapT = THREE.RepeatWrapping;
//     t.repeat.set(repeatX, repeatZ);
//     if (isColor) t.colorSpace = THREE.SRGBColorSpace;
//   };

//   setRepeat(colorTex, true);
//   setRepeat(normalTex);
//   setRepeat(roughTex);
//   setRepeat(aoTex);
//   setRepeat(heightTex);

//   ground.material = new THREE.MeshStandardMaterial({
//     map: colorTex,
//     normalMap: normalTex || null,
//     roughnessMap: roughTex || null,
//     aoMap: aoTex || null,
//     bumpMap: heightTex || null,
//     bumpScale: heightTex ? 0.05 : 0,
//     roughness: 1,
//     metalness: 0
//   });
//   ground.material.needsUpdate = true;
//   console.log('잔디 텍스처 적용 완료 (PBR 맵 포함 가능)');
// }

// // 하늘 배경: 로컬 이미지가 있으면 큐브맵/Equirect 사용, 없으면 그라데이션 스카이돔
// async function applySkyBackground() {
//   // 1) HDRI(.hdr/.exr) 우선: 있으면 환경/배경 모두 적용
//   const pmrem = new THREE.PMREMGenerator(renderer);
//   const tryLoadHDR = async (path) => new Promise((resolve) => {
//     new RGBELoader().load(path, (hdrTex) => {
//       const env = pmrem.fromEquirectangular(hdrTex).texture;
//       hdrTex.dispose();
//       resolve(env);
//     }, undefined, () => resolve(null));
//   });
//   const tryLoadEXR = async (path) => new Promise((resolve) => {
//     new EXRLoader().load(path, (exrTex) => {
//       const env = pmrem.fromEquirectangular(exrTex).texture;
//       exrTex.dispose();
//       resolve(env);
//     }, undefined, () => resolve(null));
//   });

//   let envMap = null;
//   envMap = await tryLoadHDR('./src/textures/sky.hdr');
//   if (!envMap) envMap = await tryLoadEXR('./src/textures/sky.exr');
//   if (envMap) {
//     scene.environment = envMap;
//     scene.background = envMap; // 배경도 동일하게
//     return;
//   }

//   // 2) equirect 이미지(jpg/png)로 배경만 적용
//   const eqCandidates = ['./src/textures/sky.jpg', './src/textures/sky.png'];
//   const loadImageTexture = (url) => new Promise((resolve, reject) => {
//     texLoader.load(url, resolve, undefined, reject);
//   });
//   for (const p of eqCandidates) {
//     try {
//       const tex = await loadImageTexture(p);
//       if (tex) {
//         tex.mapping = THREE.EquirectangularReflectionMapping;
//         tex.colorSpace = THREE.SRGBColorSpace;
//         scene.background = tex;
//         return;
//       }
//     } catch (_) {}
//   }

//   // 2) 로컬에 없으면 그라데이션 스카이돔 생성
//   const skyGeo = new THREE.SphereGeometry(3000, 48, 32);
//   // 뒷면을 보이게 하고, 단순 그라데이션 텍스처 사용
//   const skyCanvas = document.createElement('canvas');
//   skyCanvas.width = 2; skyCanvas.height = 2;
//   const sctx = skyCanvas.getContext('2d');
//   const grad = sctx.createLinearGradient(0, 0, 0, 2);
//   grad.addColorStop(0, '#a7c7ff'); // 위쪽 밝은 하늘
//   grad.addColorStop(1, '#e7f0ff'); // 수평선 근처
//   sctx.fillStyle = grad; sctx.fillRect(0, 0, 2, 2);
//   const skyTex = new THREE.CanvasTexture(skyCanvas);
//   const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide });
//   const skyMesh = new THREE.Mesh(skyGeo, skyMat);
//   skyMesh.renderOrder = -1;
//   scene.add(skyMesh);
// }

// // UI elements
// const interactBtn = document.getElementById("interactBtn");
// const dialog = document.getElementById("dialog");
// const dialogText = document.getElementById("dialogText");
// const dialogClose = document.getElementById("dialogClose");
// // 닫기 버튼 숨김 및 안전 가드
// if (dialogClose) {
//   dialogClose.style.display = "none";
// }
// let showInteract = false;
// let isDialogOpen = false;

// function setInteractVisible(visible) {
//   if (visible === showInteract) return;
//   showInteract = visible;
//   interactBtn.classList.toggle("hidden", !visible);
// }

// // Controls
// const controls = new PointerLockControls(camera, document.body);
// const uiStart = document.getElementById("start");
// uiStart.addEventListener("click", () => {
//   controls.lock();
// });

// controls.addEventListener("lock", () => {
//   document.getElementById("ui").classList.add("hidden");
// });

// controls.addEventListener("unlock", () => {
//   document.getElementById("ui").classList.remove("hidden");
// });

// // Movement
// const keyState = { forward: false, backward: false, left: false, right: false, jump: false, run: false };

// document.addEventListener("keydown", (e) => {
//   switch (e.code) {
//     case "KeyW": keyState.forward = true; break;
//     case "KeyS": keyState.backward = true; break;
//     case "KeyA": keyState.left = true; break;
//     case "KeyD": keyState.right = true; break;
//     case "Space": keyState.jump = true; break;
//     case "ShiftLeft":
//     case "ShiftRight": keyState.run = true; break;
//   }
// });

// document.addEventListener("keyup", (e) => {
//   switch (e.code) {
//     case "KeyW": keyState.forward = false; break;
//     case "KeyS": keyState.backward = false; break;
//     case "KeyA": keyState.left = false; break;
//     case "KeyD": keyState.right = false; break;
//     case "Space": keyState.jump = false; break;
//     case "ShiftLeft":
//     case "ShiftRight": keyState.run = false; break;
//   }
// });

// // Physics
// let velocityY = 0;
// const playerHeight = 1.6;
// const gravity = -25;
// const walkSpeed = 4.0;
// const runMultiplier = 1.8;
// const jumpVelocity = 8.5;
// let isGrounded = false;

// const clock = new THREE.Clock();

// function updatePlayer(delta) {
//   const direction = new THREE.Vector3();
//   const right = new THREE.Vector3();
//   camera.getWorldDirection(direction);
//   direction.y = 0;
//   direction.normalize();
//   right.crossVectors(direction, new THREE.Vector3(0, 1, 0)).normalize();

//   const speed = walkSpeed * (keyState.run ? runMultiplier : 1);

//   let forward = 0;
//   let strafe = 0;
//   if (keyState.forward) forward += 1;
//   if (keyState.backward) forward -= 1;
//   if (keyState.right) strafe += 1;
//   if (keyState.left) strafe -= 1;

//   const length = Math.hypot(forward, strafe);
//   if (length > 0) {
//     forward /= length;
//     strafe /= length;
//   }

//   controls.moveForward(forward * speed * delta);
//   controls.moveRight(strafe * speed * delta);

//   velocityY += gravity * delta;
//   let newY = camera.position.y + velocityY * delta;

//   const groundY = playerHeight;
//   if (newY < groundY) {
//     newY = groundY;
//     velocityY = 0;
//     isGrounded = true;
//   } else {
//     isGrounded = false;
//   }

//   if (isGrounded && keyState.jump) {
//     velocityY = jumpVelocity;
//     isGrounded = false;
//   }

//   camera.position.y = newY;
// }

// // Interaction
// const INTERACT_DISTANCE = 3.5; // 더 가까이 가야 뜨도록 조정
// const AUTO_FACE_DISTANCE = 4.0; // 더 가까이 가야 NPC가 쳐다봄

// // 말풍선 높이 조절용 상수 (사용자가 손쉽게 수정)
// const BUBBLE_WORLD_OFFSET = 0.0; // 월드 오프셋은 0으로(거리 영향 제거)
// // 화면 픽셀 오프셋(세로): "말풍선의 바닥(꼬리 기준)"을 NPC 머리보다 얼마나 위로 올릴지
// // 양수일수록 위로 이동 (바닥 y에서 이 값을 빼서 위로 올림)
// const BUBBLE_BOTTOM_OFFSET_PX = -200;
// const BUBBLE_HIDE_DISTANCE = 6.0; // 이 거리보다 멀어지면 말풍선 숨김
// // 크기 스케일 옵션 (거리와 함께 자연스럽게 변화시킬지 결정)
// const BUBBLE_SCALE_WITH_DISTANCE = true; // true면 거리 따라 크기 변화
// const BUBBLE_BASE_DIST = 4.0; // 이 거리에서 1.0배
// const BUBBLE_MIN_SCALE = 0.6; // 너무 멀어져도 이 배율보다 작아지지 않음
// const BUBBLE_MAX_SCALE = 2.4; // 더 가까이 가면 더 크게 보이도록 상향

// // 말풍선 하단 클램프(거리 기반): 멀어질수록 더 아래까지 허용하되 바닥까지는 가지 않게
// const BUBBLE_BOTTOM_LIMIT_NEAR_RATIO = 0.88; // 가까울 때 허용 하한(화면 높이 비율)
// const BUBBLE_BOTTOM_LIMIT_FAR_RATIO  = 0.97; // 충분히 멀 때 허용 하한(바닥 근처)
// const BUBBLE_BOTTOM_LIMIT_NEAR_DIST  = 3.0;  // 이 거리 이하는 near 비율 유지
// const BUBBLE_BOTTOM_LIMIT_FAR_DIST   = 12.0; // 이 거리 이상은 far 비율 고정

// // NPC 머리 기준으로 말풍선 바닥이 아래로 내려갈 수 있는 최대치(화면 px)
// // 너무 멀어질 때도 머리와의 이격이 과하게 벌어지지 않게 제한
// const BUBBLE_MAX_DOWN_FROM_HEAD_NEAR_PX = 70;  // 가까울 때 허용치
// const BUBBLE_MAX_DOWN_FROM_HEAD_FAR_PX  = 140; // 멀 때 허용치

// // 텍스트 크기 제한(px)
// const BUBBLE_TEXT_BASE_PX = 14;   // 기본 폰트 크기
// const BUBBLE_TEXT_MAX_PX = 18;    // 가까울 때 최대 폰트 크기
// const BUBBLE_TEXT_MIN_PX = 12;    // 멀 때 최소 폰트 크기

// // 프리뷰(멀리 있을 때) 설정
// const PREVIEW_TEXT = ". . .";    // 멀리 있을 때 표시할 텍스트(띄어쓰기 포함)
// const PREVIEW_FONT_PX = 22;       // 프리뷰일 때 폰트 크기
// let isPreviewing = false;         // 현재 프리뷰 모드 상태
// const PREVIEW_HYSTERESIS = 0.6;  // 프리뷰 전환 히스테리시스(미터)
// const PREVIEW_STABLE_MS = 180;   // 전환 안정 시간(ms)
// let previewSwitchDueMs = 0;      // 전환 예정 시각(안정화용)

// // 말풍선 스케일 상태(히스테리시스용)
// let bubbleScaleState = 1.0;

// // 아주 멀어지면 말풍선을 사라지게 하는 설정(프리뷰보다 더 멀 때)
// const VANISH_DOTS = true;             // 너무 멀면 말풍선도 숨김
// const BUBBLE_VANISH_DISTANCE = 8.0;   // 이 거리부터 사라짐 고려 시작
// const VANISH_HYSTERESIS = 0.8;        // 히스테리시스(미터)
// const VANISH_STABLE_MS = 180;         // 전환 안정 시간(ms)
// let isBubbleVanished = false;         // 현재 사라짐 상태
// let vanishSwitchDueMs = 0;            // 전환 예정 시각(안정화용)

// // 대사 재생 관련 상수/상태
// const LINE_HOLD_MS = 1200; // 문장 타이핑이 끝난 뒤 화면에 유지되는 시간
// const LINE_GAP_MS = 150;  // 지운 뒤 다음 문장 시작까지의 지연(전환 텀)
// const START_DELAY_MS = 350; // 대화 시작 전 살짝 대기
// let dialogQueue = []; // 문자열 배열
// let currentLineIndex = 0;
// let isLineHold = false; // 문장 유지 단계
// let isLineGap = false;  // 다음 문장 전환 대기 단계
// let linePhaseStartMs = 0; // 현재 단계 시작 시간(ms)
// let isDialogFadingOut = false; // 모든 대사 종료 후 페이드아웃 상태
// const DIALOG_FADE_MS = 400; // 페이드아웃 시간
// const PREVIEW_DOTS = true; // 멀리 있어도 '...' 프리뷰 표시 여부

// let isInDialogMode = false;
// let dialogTargetRotation = 0;
// let dialogStartTime = 0;
// let activeNpc = null; // 대화 및 말풍선/입모션의 대상 NPC
// let isTyping = false;
// let typingIndex = 0;
// let typingSpeed = 130; // ms per character (조금 더 빠르게)
// let typingStartTime = 0;
// let originalNpcScale = 1.0;
// let lastTypingTime = 0; // 마지막 타이핑 시간
// let pauseStartTime = 0; // 일시정지 시작 시간
// let isPaused = false; // 일시정지 상태
// let startDelayStartMs = 0; // 시작 지연 타이머

// // 종료 상태 플래그
// let isConversationEnding = false;

// function updateInteraction(delta) {
//   const playerPos = camera.position;
//   // 최근접 NPC 탐색
//   let nearest = npcs[0];
//   let nearestDist = Infinity;
//   for (const n of npcs) {
//     const d = playerPos.distanceTo(n.position);
//     if (d < nearestDist) { nearestDist = d; nearest = n; }
//   }
//   const distance = nearestDist;

//   console.log("거리:", distance.toFixed(2));

//   const within = distance < INTERACT_DISTANCE;
//   setInteractVisible(within);

//   // 대화 모드가 아닐 때만 자동 회전
//   if (!isInDialogMode && distance < AUTO_FACE_DISTANCE) {
//     console.log("자동 회전 중!");
//     const dx = playerPos.x - nearest.position.x;
//     const dz = playerPos.z - nearest.position.z;
//     const targetYaw = Math.atan2(dx, dz);
//     const currentYaw = nearest.rotation.y;
//     let deltaYaw = targetYaw - currentYaw;
    
//     // 각도 차이를 -π ~ π 범위로 정규화
//     while (deltaYaw > Math.PI) deltaYaw -= 2 * Math.PI;
//     while (deltaYaw < -Math.PI) deltaYaw += 2 * Math.PI;
    
//     const turnSpeed = 2.5;
//     const newYaw = currentYaw + Math.max(Math.min(deltaYaw, turnSpeed * delta), -turnSpeed * delta);
//     nearest.rotation.y = newYaw;
//   }

//   // 대화 모드일 때 부드러운 회전 애니메이션
//   if (isInDialogMode && activeNpc) {
//     const elapsed = clock.getElapsedTime() - dialogStartTime;
//     if (elapsed > 0.2) { // 200ms 지연 후 시작
//       const progress = Math.min((elapsed - 0.2) / 0.8, 1); // 0.8초 동안 회전
//       const easeOut = 1 - Math.pow(1 - progress, 3); // ease-out 곡선
      
//       // 현재 회전과 목표 회전 사이를 부드럽게 보간
//       const currentYaw = activeNpc.rotation.y;
//       let deltaYaw = dialogTargetRotation - currentYaw;
      
//       // 각도 차이를 -π ~ π 범위로 정규화
//       while (deltaYaw > Math.PI) deltaYaw -= 2 * Math.PI;
//       while (deltaYaw < -Math.PI) deltaYaw += 2 * Math.PI;
      
//       // 부드러운 회전 적용 (속도 증가)
//       activeNpc.rotation.y += deltaYaw * easeOut * 0.8;
      
//       console.log("대화 모드 회전:", progress.toFixed(2), "deltaYaw:", deltaYaw.toFixed(3), "현재:", currentYaw.toFixed(3), "목표:", dialogTargetRotation.toFixed(3));
      
//       if (progress >= 1) {
//         isInDialogMode = false;
//         console.log("대화 모드 종료");
//       }
//     }
//   }

//   // 3D 말풍선 위치 업데이트
//   if (!dialog.classList.contains("hidden")) {
//     updateDialogPosition();
//   }
  
//   // 타이핑/프리뷰/라인 전환은 대화가 열려 있을 때만 동작
//   if (isDialogOpen) {
//     const now = clock.getElapsedTime() * 1000;
//     const elapsed = now - typingStartTime; // ms 기준 통일
//     const fullText = dialogQueue[currentLineIndex] ?? "";

//     // 0) 시작 지연: 지연 동안엔 프리뷰 표기만
//     if (now - startDelayStartMs < START_DELAY_MS) {
//       isPreviewing = true;
//       dialogText.textContent = PREVIEW_TEXT;
//       return; // 아직 타이핑 시작 안 함
//     }
//     // 지연이 끝났으면 타이핑 활성화
//     if (!isTyping && !isLineHold && !isLineGap && currentLineIndex < dialogQueue.length) {
//       if (!isConversationEnding) {
//         isTyping = true;
//         // 타이핑 시작 기준으로 lastTypingTime 재설정(상대 시간)
//         lastTypingTime = (now - typingStartTime) - typingSpeed;
//       }
//     }

//     // 1) 거리 프리뷰: 멀어지면 언제든 '. . .' 로 (공간+시간 히스테리시스)
//     if (PREVIEW_DOTS) {
//       const distance = camera.position.distanceTo((activeNpc||nearest).position);
//       const bubble = dialog.querySelector('.bubble');
//       if (bubble) {
//         const nowMs = now;
//         let wantPreview = isPreviewing;
//         if (!isPreviewing && distance > BUBBLE_HIDE_DISTANCE + PREVIEW_HYSTERESIS) {
//           wantPreview = true;
//         } else if (isPreviewing && distance < BUBBLE_HIDE_DISTANCE - PREVIEW_HYSTERESIS) {
//           wantPreview = false;
//         }
//         // 시간 히스테리시스: 상태 변경은 일정 시간 유지된 후에 확정
//         if (wantPreview !== isPreviewing) {
//           if (previewSwitchDueMs === 0) previewSwitchDueMs = nowMs + PREVIEW_STABLE_MS;
//           if (nowMs >= previewSwitchDueMs) {
//             isPreviewing = wantPreview;
//             previewSwitchDueMs = 0;
//           }
//         } else {
//           previewSwitchDueMs = 0;
//         }
//         if (isPreviewing) dialogText.textContent = PREVIEW_TEXT;
//       }
//     }

//     // 프리뷰보다 더 멀면 말풍선 자체를 숨김(히스테리시스 + 안정 시간)
//     if (VANISH_DOTS) {
//       const distance = camera.position.distanceTo(npc.position);
//       const bubble = dialog.querySelector('.bubble');
//       if (bubble) {
//         const nowMs = now;
//         let wantVanish = isBubbleVanished;
//         if (!isBubbleVanished && distance > BUBBLE_VANISH_DISTANCE + VANISH_HYSTERESIS) {
//           wantVanish = true;
//         } else if (isBubbleVanished && distance < BUBBLE_VANISH_DISTANCE - VANISH_HYSTERESIS) {
//           wantVanish = false;
//         }
//         if (wantVanish !== isBubbleVanished) {
//           if (vanishSwitchDueMs === 0) vanishSwitchDueMs = nowMs + VANISH_STABLE_MS;
//           if (nowMs >= vanishSwitchDueMs) {
//             isBubbleVanished = wantVanish;
//             vanishSwitchDueMs = 0;
//             if (isBubbleVanished) {
//               // 페이드아웃 후 숨김(프리뷰/타이핑 상태는 유지)
//               bubble.style.transition = `opacity 0.25s ease-out, transform 0.25s ease-out`;
//               bubble.style.opacity = '0';
//               setTimeout(() => {
//                 if (isBubbleVanished) bubble.style.display = 'none';
//               }, 260);
//             } else {
//               // 다시 보이게
//               bubble.style.display = 'flex';
//               requestAnimationFrame(() => {
//                 bubble.style.transition = `opacity 0.25s ease-out, transform 0.25s ease-out`;
//                 bubble.style.opacity = '1';
//               });
//             }
//           }
//         } else {
//           vanishSwitchDueMs = 0;
//         }
//       }
//     }

//     // 2) 타이핑/단계 전환 로직
//     if (isTyping) {
//       if (typingIndex < fullText.length) {
//         const currentChar = fullText[typingIndex];
//         if (currentChar === " ") {
//           if (!isPaused) { isPaused = true; pauseStartTime = elapsed; }
//           if (elapsed - pauseStartTime >= 600) { typingIndex++; isPaused = false; lastTypingTime = elapsed; }
//         } else {
//           if (!isPaused) {
//             const timeSinceLastChar = elapsed - lastTypingTime;
//             if (timeSinceLastChar >= typingSpeed) { typingIndex++; lastTypingTime = elapsed; }
//           }
//         }
//         let displayText = ""; for (let i = 0; i < typingIndex; i++) displayText += fullText[i];
//         if (!isPreviewing) dialogText.textContent = displayText; // 프리뷰 중엔 덮어쓰지 않음
//       }
//       if (typingIndex >= fullText.length) { const nowMs = now; if (!isLineHold && !isLineGap) { isLineHold = true; linePhaseStartMs = nowMs; } isTyping = false; }
//     } else {
//       if (isLineHold && now - linePhaseStartMs >= LINE_HOLD_MS) { isLineHold = false; isLineGap = true; linePhaseStartMs = now; dialogText.textContent = ""; }
//       if (isLineGap && now - linePhaseStartMs >= LINE_GAP_MS) {
//         isLineGap = false; typingIndex = 0; const elapsedNow = now - typingStartTime; lastTypingTime = elapsedNow - typingSpeed;
//         if (currentLineIndex + 1 < dialogQueue.length) { currentLineIndex++; isTyping = true; }
//         else { const bubble = dialog.querySelector('.bubble'); if (bubble && !isDialogFadingOut) { isDialogFadingOut = true; isConversationEnding = true; currentLineIndex = dialogQueue.length; bubble.style.transition = `opacity ${DIALOG_FADE_MS}ms ease-out, transform .3s ease-out`; bubble.style.opacity = '0'; setTimeout(() => { bubble.style.display = 'none'; isDialogOpen = false; isDialogFadingOut = false; 
//               // 대화 상태 완전 종료
//               isTyping = false;
//               isLineHold = false;
//               isLineGap = false;
//               isPaused = false;
//               isPreviewing = false;
//               typingIndex = 0;
//               dialogQueue = [];
//               typingStartTime = 0;
//               startDelayStartMs = 0;
//               isConversationEnding = false;
//               // 입 모션 복원
//               (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
//               }, DIALOG_FADE_MS + 20); } }
//          // 모든 문장 종료 이후 입 모션 정지
//          (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
//        }
//      }
//    }

//   // 박스 크기 애니메이션 (입 모션)
//   if (!isPreviewing && (isTyping || isPaused)) {
//     const elapsedMs = clock.getElapsedTime() * 1000 - typingStartTime;
//     const fullTextForMouth = dialogQueue[currentLineIndex] ?? "";

//     if (isTyping && !isPaused) {
//       const timeSinceLastChar = elapsedMs - lastTypingTime;
//       const charProgress = timeSinceLastChar / typingSpeed; // 0~1 범위

//       const currentChar = fullTextForMouth[typingIndex - 1];
//       const isActualText = currentChar && currentChar !== " " && currentChar !== "." && currentChar !== "," && currentChar !== "?" && currentChar !== "!";

//       if (isActualText && charProgress >= 0 && charProgress <= 0.5) {
//         const scale = 1.0 + 0.1 * Math.sin(charProgress * Math.PI / 0.5);
//         (activeNpc||nearest).scale.set(scale, scale, scale);
//         if (charProgress >= 0.1 && charProgress <= 0.2) {
//           let displayText = "";
//           for (let i = 0; i < typingIndex; i++) displayText += fullTextForMouth[i];
//           dialogText.textContent = displayText;
//         }
//       } else {
//         (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
//       }
//     } else if (isPaused) {
//       const pauseProgress = (elapsedMs - pauseStartTime) / 600; // 0~1 범위
//       if (pauseProgress >= 0 && pauseProgress <= 0.3) {
//         const scale = 1.0 + 0.08 * Math.sin(pauseProgress * Math.PI / 0.3);
//         (activeNpc||nearest).scale.set(scale, scale, scale);
//       } else {
//         (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
//       }
//     }
//   }
//   // 프리뷰 중일 때는 입 모션 정지(원래 크기 유지)
//   if (isPreviewing) {
//     (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
//   }

//   // 선택지 UI 위치 업데이트
//   updateChoicesPosition();
//   // 선택지 가시성 업데이트
//   updateChoicesVisibility(distance);
// }

// function updateDialogPosition() {
//   // 말풍선은 활성 NPC(대화 중) → 없으면 최근접 NPC 기준
//   let anchor = activeNpc;
//   if (!anchor) {
//     let minD = Infinity; let pick = npcs[0];
//     const cam = camera.position;
//     for (const n of npcs) {
//       const d = cam.distanceTo(n.position);
//       if (d < minD) { minD = d; pick = n; }
//     }
//     anchor = pick;
//   }
//   const npcPos = anchor.position.clone();
//   const cardHeight = (typeof npcHeight !== 'undefined' ? npcHeight : 2.0);
//   // 스케일과 무관한 고정 머리 높이 기준(메쉬의 원래 높이 사용)
//   const headWorld = new THREE.Vector3(npcPos.x, npcPos.y + cardHeight + BUBBLE_WORLD_OFFSET, npcPos.z);

//   const bubble = dialog.querySelector('.bubble');
//   if (!bubble) return;

//   // 화면 좌표로 투영
//   const screenPos = headWorld.clone().project(camera);
//   if (screenPos.z >= 1) { bubble.style.display = 'none'; return; }

//   const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
//   const yBottom = (-screenPos.y * 0.5 + 0.5) * window.innerHeight; // 말풍선 바닥(머리 위치를 투영)

//   // 크기 스케일(거리 기반 + 히스테리시스)
//   let scale = 1.0;
//   if (BUBBLE_SCALE_WITH_DISTANCE) {
//     const dist = camera.position.distanceTo(anchor.position);
//     const targetScale = THREE.MathUtils.clamp(BUBBLE_BASE_DIST / dist, BUBBLE_MIN_SCALE, BUBBLE_MAX_SCALE);
//     const isGettingCloser = targetScale > bubbleScaleState;
//     const lerpAlpha = isGettingCloser ? 0.35 : 0.12;
//     bubbleScaleState = THREE.MathUtils.lerp(bubbleScaleState, targetScale, lerpAlpha);
//     scale = bubbleScaleState;
//   }

//   const baseW = 150, baseH = 60;
//   bubble.style.width = `${baseW}px`;
//   bubble.style.height = `${baseH}px`;

//   // 바닥 y를 오프셋(스케일 반영)으로 이동 후, 화면 하단 클램프
//   const effectiveOffsetPx = BUBBLE_BOTTOM_OFFSET_PX * Math.max(scale, 0.6);
//   let yBottomWithOffset = yBottom - effectiveOffsetPx;
//   // NPC 머리 기준 최대 하강치(거리-보간)로 추가 제한
//   const distForClamp = camera.position.distanceTo(anchor.position);
//   const t2 = THREE.MathUtils.clamp(
//     (distForClamp - BUBBLE_BOTTOM_LIMIT_NEAR_DIST) / (BUBBLE_BOTTOM_LIMIT_FAR_DIST - BUBBLE_BOTTOM_LIMIT_NEAR_DIST),
//     0, 1
//   );
//   const maxDownPx = THREE.MathUtils.lerp(
//     BUBBLE_MAX_DOWN_FROM_HEAD_NEAR_PX,
//     BUBBLE_MAX_DOWN_FROM_HEAD_FAR_PX,
//     t2
//   );
//   const maxBottomFromHead = yBottom + maxDownPx; // 머리에서 아래로 최대 하강치
//   yBottomWithOffset = Math.min(yBottomWithOffset, maxBottomFromHead);
//   // 거리 기반 하한 비율 보간(near~far)
//   const t = THREE.MathUtils.clamp(
//     (distForClamp - BUBBLE_BOTTOM_LIMIT_NEAR_DIST) / (BUBBLE_BOTTOM_LIMIT_FAR_DIST - BUBBLE_BOTTOM_LIMIT_NEAR_DIST),
//     0,
//     1
//   );
//   // 가깝고 멀 때 모두 NPC 머리 기준에서 너무 멀어지지 않도록 스케일 보정(멀수록 약간만 완화)
//   const bottomRatio = THREE.MathUtils.lerp(
//     BUBBLE_BOTTOM_LIMIT_NEAR_RATIO,
//     BUBBLE_BOTTOM_LIMIT_FAR_RATIO,
//     t
//   );
//   const maxBottomPx = window.innerHeight * bottomRatio;
//   const clampedBottom = Math.min(yBottomWithOffset, maxBottomPx);

//   bubble.style.left = `${x}px`;
//   // translateY(-100%)이므로 top은 "바닥 y"로 설정하면 자동으로 위로 한 높이만큼 올라감
//   bubble.style.top = `${clampedBottom}px`;
//   bubble.style.transform = `translate(-50%, -100%) scale(${scale})`;
//   bubble.style.display = 'flex';

//   if (isPreviewing) {
//     dialogText.style.fontSize = `${PREVIEW_FONT_PX}px`;
//   } else {
//     const scaledFont = BUBBLE_TEXT_BASE_PX * Math.min(scale, 1.4);
//     const clampedFont = THREE.MathUtils.clamp(Math.round(scaledFont), BUBBLE_TEXT_MIN_PX, BUBBLE_TEXT_MAX_PX);
//     dialogText.style.fontSize = `${clampedFont}px`;
//   }
// }

// function rotateNpc180() {
//   console.log("rotateNpc180 호출됨!");
  
//   // 대화 모드 시작
//   isInDialogMode = true;
//   dialogStartTime = clock.getElapsedTime();
  
//   // 목표 회전 각도 계산 (플레이어를 향해)
//   const playerPos = camera.position;
//   // 대화 대상 선택: 활성 NPC 없으면 최근접 NPC
//   if (!activeNpc) {
//     let best = npcs[0]; let bestD = Infinity;
//     for (const n of npcs) {
//       const d = playerPos.distanceTo(n.position);
//       if (d < bestD) { bestD = d; best = n; }
//     }
//     activeNpc = best;
//   }
//   const npcPos = activeNpc.position;
//   const dx = playerPos.x - npcPos.x;
//   const dz = playerPos.z - npcPos.z;
//   dialogTargetRotation = Math.atan2(dx, dz);
  
//   console.log("목표 회전 각도:", dialogTargetRotation.toFixed(3));
// }

// function openDialog(text) {
//   // 항상 상태 초기화(재시작 보장)
//   isTyping = false; // 지연이 끝나면 true로 전환
//   isLineHold = false;
//   isLineGap = false;
//   isDialogFadingOut = false;
//   typingIndex = 0;
//   typingStartTime = clock.getElapsedTime() * 1000; // ms 기준
//   lastTypingTime = -typingSpeed; // 상대시간 기준 첫 글자 즉시
//   isPaused = false;
//   startDelayStartMs = typingStartTime; // 지연 시작 시각

//   dialog.classList.remove("hidden");
//   isDialogOpen = true;
  
//   // 입력 파싱
//   if (Array.isArray(text)) {
//     dialogQueue = text.filter(t => typeof t === 'string');
//   } else if (typeof text === 'string') {
//     if (text.includes(',')) dialogQueue = text.split(',').map(s => s.trim()).filter(Boolean);
//     else dialogQueue = [text];
//   } else {
//     dialogQueue = ["..."];
//   }
//   currentLineIndex = 0;
//   dialogText.textContent = "";
  
//   // 말풍선 표시 애니메이션 준비
//   const bubble = dialog.querySelector('.bubble');
//   if (bubble) {
//     bubble.style.display = 'none';
//     bubble.style.opacity = '0';
//     bubble.style.transition = 'none';
//     updateDialogPosition();
//     setTimeout(() => {
//       bubble.style.display = 'flex';
//       requestAnimationFrame(() => {
//         bubble.style.transition = 'opacity 0.3s ease-out, transform 0.3s ease-out';
//         bubble.style.opacity = '1';
//       });
//     }, 10);
//   }
//   console.log("대화 준비: 시작 지연", START_DELAY_MS, 'ms');
// }

// function closeDialog() {
//   dialog.classList.add("hidden");
//   isDialogOpen = false;
// }

// // 유틸: 대화 상태 리셋(강제 종료)
// function resetDialog() {
//   isTyping = false;
//   isLineHold = false;
//   isLineGap = false;
//   isDialogFadingOut = false;
//   typingIndex = 0;
//   dialogQueue = [];
//   const bubble = dialog.querySelector('.bubble');
//   if (bubble) {
//     bubble.style.transition = 'none';
//     bubble.style.opacity = '0';
//     bubble.style.display = 'none';
//   }
//   isDialogOpen = false;
// }


// // 공통 대사 설정(원하는 대사 배열로 수정)
// const DIALOG_LINES = [
//   "안녕하세요. 오늘 날씨가 참 좋네요.",
//   "잠깐 산책이라도 하실래요?",
//   "카페에서 차 한 잔 하며 이야기 나눠도 좋아요."
// ];
// interactBtn.addEventListener("click", () => {
//   resetDialog();
//   rotateNpc180();
//   openDialog(DIALOG_LINES);
// });

// document.addEventListener("keydown", (e) => {
//   if (e.code === "KeyE" && showInteract) {
//     resetDialog();
//     rotateNpc180();
//     openDialog(DIALOG_LINES);
//   }
// });





// // interactBtn.addEventListener("click", () => {
// //   if (isDialogOpen) return;
// //   rotateNpc180();
// //   openDialog(["안녕하세요", "반갑습니다"]);
// // });

// // document.addEventListener("keydown", (e) => {
// //   if (e.code === "KeyE" && showInteract) {
// //     if (!isDialogOpen) {
// //       rotateNpc180();
// //       openDialog(["안녕하세요", "반갑습니다"]);
// //     }
// //   }
// // });

// if (dialogClose) {
//   dialogClose.addEventListener("click", closeDialog);
// }

// // 선택지 UI 참조
// const choicesEl = document.getElementById('choices');
// const choiceTalkBtn = document.getElementById('choiceTalk');
// const choiceExitBtn = document.getElementById('choiceExit');

// // '대화하기' 클릭 → 대화 시작
// if (choiceTalkBtn) {
//   choiceTalkBtn.addEventListener('click', () => {
//     resetDialog();
//     rotateNpc180();
//     openDialog(DIALOG_LINES);
//     choicesEl?.classList.add('hidden');
//   });
// }

// function updateChoicesPosition() {
//   if (!choicesEl) return;
//   // NPC 하단 중앙에 배치 (사진처럼 패널 아래쪽 중앙)
//   const cardHeight = (typeof npcHeight !== 'undefined' ? npcHeight : 2.0);

//   // NPC 패널의 하단 쪽(약 15~20% 높이) 지점을 앵커로 사용합니다.
//   // 최근접 NPC 기준으로 버튼 위치
//   let anchor = npcs[0];
//   let minD = Infinity;
//   const cam = camera.position;
//   for (const n of npcs) {
//     const d = cam.distanceTo(n.position);
//     if (d < minD) { minD = d; anchor = n; }
//   }
//   const anchorWorld = anchor.position.clone().add(new THREE.Vector3(0, cardHeight * 0.18, 0));
//   const screenPos = anchorWorld.clone().project(camera);
//   if (screenPos.z >= 1) { choicesEl.classList.add('hidden'); return; }

//   const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
//   const y = (-screenPos.y * 0.5 + 0.5) * window.innerHeight;

//   if (choiceTalkBtn) {
//     choiceTalkBtn.style.left = `${x}px`;
//     choiceTalkBtn.style.top = `${y}px`;
//     choiceTalkBtn.style.transform = 'translate(-50%, -50%)';
//   }
// }

// function updateChoicesVisibility(distance) {
//   if (!choicesEl) return;
//   const shouldShow = distance < INTERACT_DISTANCE && !isDialogOpen;
//   const btn = choiceTalkBtn;
//   if (!btn) return;
//   if (shouldShow) {
//     // 처음 보일 때도 자연스럽게 페이드/슬라이드 인
//     choicesEl.classList.remove('hidden');
//     requestAnimationFrame(() => {
//       btn.classList.add('is-visible');
//     });
//   } else {
//     // 페이드 아웃 후 숨김
//     btn.classList.remove('is-visible');
//     // transition 시간보다 약간 길게 대기 후 hidden 처리
//     setTimeout(() => {
//       if (!btn.classList.contains('is-visible')) {
//         choicesEl.classList.add('hidden');
//       }
//     }, 300);
//   }
// }

// // 조준점 기반 선택지 hover/활성화
// function updateReticleHover() {
//   if (!choicesEl || choicesEl.classList.contains('hidden')) return null;
//   const centerX = window.innerWidth / 2;
//   const centerY = window.innerHeight / 2;
//   const nodes = [choiceTalkBtn];
//   let active = null;
//   nodes.forEach((btn) => {
//     if (!btn || btn.offsetParent === null) return; // 표시되지 않으면 skip
//     const rect = btn.getBoundingClientRect();
//     const hit = centerX >= rect.left && centerX <= rect.right && centerY >= rect.top && centerY <= rect.bottom;
//     if (hit) { btn.classList.add('hover'); active = btn; }
//     else btn.classList.remove('hover');
//   });
//   return active;
// }

// // 키/마우스 활성화
// document.addEventListener('keydown', (e) => {
//   // 대화 시작은 Enter만 허용 (Space=점프, E 제거)
//   if (e.code === 'Enter') {
//     const active = updateReticleHover();
//     if (active) { active.click(); return; }
//     // 선택지가 없으면 E키 기본 동작으로 대화 시작
//     if (!isDialogOpen) {
//       resetDialog();
//       rotateNpc180();
//       openDialog(DIALOG_LINES);
//     }
//   }
// });

// // 마우스 클릭(좌클릭)로도 조준점 대상 실행
// document.addEventListener('mousedown', (e) => {
//   if (e.button !== 0) return; // 좌클릭만
//   const active = updateReticleHover();
//   if (active) active.click();
// });

// // 포인터 디바이스(터치 포함) 대응
// document.addEventListener('pointerdown', (e) => {
//   if (e.button && e.button !== 0) return;
//   const active = updateReticleHover();
//   if (active) active.click();
// });

// // Resize
// function onResize() {
//   camera.aspect = window.innerWidth / window.innerHeight;
//   camera.updateProjectionMatrix();
//   renderer.setSize(window.innerWidth, window.innerHeight);
// }
// window.addEventListener("resize", onResize);

// // Main loop
// function gameLoop() {
//   const delta = clock.getDelta();
//   updatePlayer(delta);
// // 단일 NPC 전역 로직으로 복원
//   updateInteraction(delta);
//   // 가장 가까운 NPC를 기준으로 대화하기 버튼 가시성/위치 업데이트
//   let nearest = npcs[0];
//   let nearestDist = Infinity;
//   const cam = camera.position;
//   for (const n of npcs) {
//     const d = cam.distanceTo(n.position);
//     if (d < nearestDist) { nearestDist = d; nearest = n; }
//   }
//   if (choicesEl && choiceTalkBtn) {
//     if (nearestDist < INTERACT_DISTANCE) {
//       choicesEl.classList.remove('hidden');
//       choiceTalkBtn.classList.add('is-visible');
//       showInteract = true;
//     } else {
//       choiceTalkBtn.classList.remove('is-visible');
//       setTimeout(() => { if (!choiceTalkBtn.classList.contains('is-visible')) choicesEl.classList.add('hidden'); }, 280);
//       showInteract = false;
//     }
//     // 위치는 기존 함수가 최근접 NPC 기준으로 계산
//     updateChoicesPosition();
//   }
//   updateReticleHover();
//   renderer.render(scene, camera);
//   requestAnimationFrame(gameLoop);
// }

// console.log("게임 시작!");
// alignNpcToSunAndPlacePlayer();
// // spawnExtraNpcs(); // 다중 NPC 비활성화
// gameLoop();










import * as THREE from "three";
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { EXRLoader } from "three/addons/loaders/EXRLoader.js";

console.log("스크립트 로드됨");

// 배경음 관련 변수
let bgmAudio = null;
let bgmSource = null;
let isBgmLoaded = false;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffffff); // 초기값, 이후 하늘 적용 시 대체됨

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 5000);
camera.position.set(0, 1.6, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// Lights
const hemi = new THREE.HemisphereLight(0xbfd9ff, 0x3a3a47, 0.9); // 하늘/지면색 톤 조정
scene.add(hemi);
const dir = new THREE.DirectionalLight(0xffffff, 1);
dir.position.set(5, 10, 2);
dir.castShadow = true;
dir.shadow.mapSize.width = 2048;
dir.shadow.mapSize.height = 2048;
dir.shadow.camera.near = 0.5;
dir.shadow.camera.far = 100;
dir.shadow.camera.top = 30;
dir.shadow.camera.bottom = -30;
dir.shadow.camera.left = -30;
dir.shadow.camera.right = 30;
scene.add(dir);

// Ground
const GROUND_SIZE_X = 4000; // 넓은 평면으로 가장자리 라인 방지
const GROUND_SIZE_Z = 4000;
const groundGeo = new THREE.PlaneGeometry(GROUND_SIZE_X, GROUND_SIZE_Z, 1, 1);
// aoMap 사용을 위해 uv2 복제
if (groundGeo.attributes.uv) {
  groundGeo.setAttribute('uv2', new THREE.BufferAttribute(groundGeo.attributes.uv.array, 2));
}
const groundMat = new THREE.MeshStandardMaterial({ color: 0x2b334a, roughness: 1, metalness: 0 });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
// 잔디 텍스처 적용 시도(로컬 → 폴백 순서)
applyGrassTextureToGround();

// 하늘 배경 적용(로컬 sky.*가 있으면 사용, 없으면 그라데이션 스카이돔)
applySkyBackground();

// NPC: 얇은 종이 이미지 카드
const npcWidth = 2.0;
const npcHeight = 2.0;
const npcDepth = 0.02;

const texLoader = new THREE.TextureLoader();
const placeholderTex = makePaperTexture();
placeholderTex.colorSpace = THREE.SRGBColorSpace;

const frontMat = new THREE.MeshStandardMaterial({
  map: placeholderTex,
  transparent: true,
  side: THREE.FrontSide
});
const backMat = new THREE.MeshStandardMaterial({ color: 0xf5f2e8, side: THREE.FrontSide });
const sideMat = new THREE.MeshStandardMaterial({ color: 0xf0ede3 });

// BoxMaterial 순서: +x, -x, +y, -y, +z(앞), -z(뒤)
const npcGeo = new THREE.BoxGeometry(npcWidth, npcHeight, npcDepth);
let npc = new THREE.Mesh(npcGeo, [sideMat, sideMat, sideMat, sideMat, frontMat, backMat]);
npc.position.set(0, npcHeight / 2, -5);
npc.castShadow = true;
scene.add(npc);
// 다중 NPC 및 컨트롤러 등록
const npcs = [];
// 컨트롤러 관련(복구 단계에서는 사용하지 않음)
const controllers = [];

npcs.push(npc);
npc.dialogLines = [
  "여르미님 안녕하세요. 고농축코딱지에요",
  "잠깐 산책이라도 하실래요?",
  "카페에서 차 한 잔 하며 이야기 나눠도 좋아요."
];
/* class NpcController {
  constructor(mesh, lines) {
    this.mesh = mesh;
    this.lines = Array.isArray(lines) && lines.length ? lines : [
      "안녕하세요. 오늘 날씨가 참 좋네요.",
      "잠깐 산책이라도 하실래요?",
      "카페에서 차 한 잔 하며 이야기 나눠도 좋아요."
    ];
    const container = document.getElementById('dialog');
    this.bubble = document.createElement('div');
    this.bubble.className = 'bubble';
    this.text = document.createElement('div');
    this.text.className = 'text';
    this.bubble.appendChild(this.text);
    container.appendChild(this.bubble);
    this.bubble.style.display = 'none';
    this.bubble.style.opacity = '0';
    this.bubbleScale = 1.0;
    // state
    this.rotating = false;
    this.rotateStartTime = 0;
    this.rotateTarget = 0;
    this.isDialogOpen = false;
    this.currentLineIndex = 0;
    this.isTyping = false;
    this.typingIndex = 0;
    this.typingSpeed = 130;
    this.typingStartTime = 0;
    this.lastTypingTime = 0;
    this.isPaused = false;
    this.pauseStartTime = 0;
    this.startDelayStartMs = 0;
    this.isLineHold = false;
    this.isLineGap = false;
    this.linePhaseStartMs = 0;
    this.isDialogFadingOut = false;
    this.isConversationEnding = false;
    this.isPreviewing = false;
    this.previewSwitchDueMs = 0;
  }
  start() {
    const container = document.getElementById('dialog');
    container.classList.remove('hidden');
    const cam = camera.position;
    const dx = cam.x - this.mesh.position.x;
    const dz = cam.z - this.mesh.position.z;
    this.rotateTarget = Math.atan2(dx, dz);
    this.rotating = true;
    this.rotateStartTime = clock.getElapsedTime();
    this.isDialogOpen = true;
    this.currentLineIndex = 0;
    this.isTyping = false;
    this.typingIndex = 0;
    this.typingStartTime = clock.getElapsedTime() * 1000;
    this.lastTypingTime = -this.typingSpeed;
    this.isPaused = false;
    this.startDelayStartMs = this.typingStartTime;
    this.isLineHold = false;
    this.isLineGap = false;
    this.isDialogFadingOut = false;
    this.isConversationEnding = false;
    this.isPreviewing = false;
    this.text.textContent = '';
    this.bubble.style.display = 'flex';
    requestAnimationFrame(() => { this.bubble.style.opacity = '1'; });
  }
  update(delta) {
    const cam = camera.position;
    const distance = cam.distanceTo(this.mesh.position);
    // rotate idle
    if (!this.rotating && !this.isDialogOpen && distance < AUTO_FACE_DISTANCE) {
      const dx = cam.x - this.mesh.position.x;
      const dz = cam.z - this.mesh.position.z;
      const targetYaw = Math.atan2(dx, dz);
      let dy = targetYaw - this.mesh.rotation.y;
      while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
      const turnSpeed = 2.5; this.mesh.rotation.y += Math.max(Math.min(dy, turnSpeed * delta), -turnSpeed * delta);
    }
    if (this.rotating) {
      const elapsed = clock.getElapsedTime() - this.rotateStartTime;
      if (elapsed > 0.2) {
        const progress = Math.min((elapsed - 0.2) / 0.8, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);
        let dy = this.rotateTarget - this.mesh.rotation.y;
        while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
        this.mesh.rotation.y += dy * easeOut * 0.8;
        if (progress >= 1) this.rotating = false;
      }
    }
    // bubble pos/scale
    this.updateBubblePosition();
    if (!this.isDialogOpen) return;
    const now = clock.getElapsedTime() * 1000;
    const elapsed = now - this.typingStartTime;
    const fullText = this.lines[this.currentLineIndex] ?? '';
    if (now - this.startDelayStartMs < START_DELAY_MS) { this.isPreviewing = true; this.text.textContent = PREVIEW_TEXT; return; }
    if (!this.isTyping && !this.isLineHold && !this.isLineGap && this.currentLineIndex < this.lines.length) {
      if (!this.isConversationEnding) { this.isTyping = true; this.lastTypingTime = (now - this.typingStartTime) - this.typingSpeed; }
    }
    // preview
    if (PREVIEW_DOTS) {
      let want = this.isPreviewing;
      if (!this.isPreviewing && distance > BUBBLE_HIDE_DISTANCE + PREVIEW_HYSTERESIS) want = true;
      else if (this.isPreviewing && distance < BUBBLE_HIDE_DISTANCE - PREVIEW_HYSTERESIS) want = false;
      if (want !== this.isPreviewing) { if (!this.previewSwitchDueMs) this.previewSwitchDueMs = now + PREVIEW_STABLE_MS; if (now >= this.previewSwitchDueMs) { this.isPreviewing = want; this.previewSwitchDueMs = 0; } } else { this.previewSwitchDueMs = 0; }
      if (this.isPreviewing) this.text.textContent = PREVIEW_TEXT;
    }
    // typing
    if (this.isTyping) {
      if (this.typingIndex < fullText.length) {
        const ch = fullText[this.typingIndex];
        if (ch === ' ') {
          if (!this.isPaused) { this.isPaused = true; this.pauseStartTime = elapsed; }
          if (elapsed - this.pauseStartTime >= 600) { this.typingIndex++; this.isPaused = false; this.lastTypingTime = elapsed; }
        } else {
          if (!this.isPaused) { const since = elapsed - this.lastTypingTime; if (since >= this.typingSpeed) { this.typingIndex++; this.lastTypingTime = elapsed; } }
        }
        let display = ''; for (let i = 0; i < this.typingIndex; i++) display += fullText[i];
        if (!this.isPreviewing) this.text.textContent = display;
      }
      if (this.typingIndex >= fullText.length) { if (!this.isLineHold && !this.isLineGap) { this.isLineHold = true; this.linePhaseStartMs = now; } this.isTyping = false; }
    } else {
      if (this.isLineHold && now - this.linePhaseStartMs >= LINE_HOLD_MS) { this.isLineHold = false; this.isLineGap = true; this.linePhaseStartMs = now; this.text.textContent = ''; }
      if (this.isLineGap && now - this.linePhaseStartMs >= LINE_GAP_MS) {
        this.isLineGap = false; this.typingIndex = 0; const eNow = now - this.typingStartTime; this.lastTypingTime = eNow - this.typingSpeed;
        if ((this.currentLineIndex + 1) < this.lines.length) { this.currentLineIndex++; this.isTyping = true; }
        else { if (!this.isDialogFadingOut) { this.isDialogFadingOut = true; this.isConversationEnding = true; this.currentLineIndex = this.lines.length; this.bubble.style.transition = `opacity ${DIALOG_FADE_MS}ms ease-out, transform .3s ease-out`; this.bubble.style.opacity = '0'; setTimeout(() => { this.bubble.style.display = 'none'; this.isDialogOpen = false; this.isDialogFadingOut = false; this.isTyping = false; this.isLineHold = false; this.isLineGap = false; this.isPaused = false; this.isPreviewing = false; this.typingIndex = 0; this.typingStartTime = 0; this.startDelayStartMs = 0; this.isConversationEnding = false; this.mesh.scale.set(1,1,1); }, DIALOG_FADE_MS + 20); } this.mesh.scale.set(1,1,1); }
      }
    }
    // mouth
    if (!this.isPreviewing && (this.isTyping || this.isPaused)) {
      const elapsedMs = now - this.typingStartTime;
      const mouthText = this.lines[this.currentLineIndex] ?? '';
      if (this.isTyping && !this.isPaused) {
        const since = elapsedMs - this.lastTypingTime; const prog = since / this.typingSpeed; const cur = mouthText[this.typingIndex - 1]; const isText = cur && cur !== ' ' && cur !== '.' && cur !== ',' && cur !== '?' && cur !== '!'; if (isText && prog >= 0 && prog <= 0.5) { const scale = 1.0 + 0.1 * Math.sin(prog * Math.PI / 0.5); this.mesh.scale.set(scale, scale, scale); } else { this.mesh.scale.set(1,1,1); }
      } else if (this.isPaused) {
        const p = (elapsedMs - this.pauseStartTime) / 600; if (p >= 0 && p <= 0.3) { const s = 1.0 + 0.08 * Math.sin(p * Math.PI / 0.3); this.mesh.scale.set(s, s, s); } else { this.mesh.scale.set(1,1,1); }
      }
    } else {
      this.mesh.scale.set(1,1,1);
    }
  }
  updateBubblePosition() {
    const npcPos = this.mesh.position.clone();
    const cardHeight = (typeof npcHeight !== 'undefined' ? npcHeight : 2.0);
    const headWorld = new THREE.Vector3(npcPos.x, npcPos.y + cardHeight + BUBBLE_WORLD_OFFSET, npcPos.z);
    const screenPos = headWorld.clone().project(camera);
    if (screenPos.z >= 1) { this.bubble.style.display = 'none'; return; }
    const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
    const yBottom = (-screenPos.y * 0.5 + 0.5) * window.innerHeight;
    let scale = 1.0;
    if (BUBBLE_SCALE_WITH_DISTANCE) {
      const dist = camera.position.distanceTo(this.mesh.position);
      const targetScale = THREE.MathUtils.clamp(BUBBLE_BASE_DIST / dist, BUBBLE_MIN_SCALE, BUBBLE_MAX_SCALE);
      const isGettingCloser = targetScale > this.bubbleScale;
      const lerpAlpha = isGettingCloser ? 0.35 : 0.12;
      this.bubbleScale = THREE.MathUtils.lerp(this.bubbleScale, targetScale, lerpAlpha);
      scale = this.bubbleScale;
    }
    const effectiveOffsetPx = BUBBLE_BOTTOM_OFFSET_PX * Math.max(scale, 0.6);
    let yBottomWithOffset = yBottom - effectiveOffsetPx;
    const distForClamp = camera.position.distanceTo(this.mesh.position);
    const t2 = THREE.MathUtils.clamp((distForClamp - BUBBLE_BOTTOM_LIMIT_NEAR_DIST) / (BUBBLE_BOTTOM_LIMIT_FAR_DIST - BUBBLE_BOTTOM_LIMIT_NEAR_DIST), 0, 1);
    const maxDownPx = THREE.MathUtils.lerp(BUBBLE_MAX_DOWN_FROM_HEAD_NEAR_PX, BUBBLE_MAX_DOWN_FROM_HEAD_FAR_PX, t2);
    const maxBottomFromHead = yBottom + maxDownPx;
    yBottomWithOffset = Math.min(yBottomWithOffset, maxBottomFromHead);
    const t = THREE.MathUtils.clamp((distForClamp - BUBBLE_BOTTOM_LIMIT_NEAR_DIST) / (BUBBLE_BOTTOM_LIMIT_FAR_DIST - BUBBLE_BOTTOM_LIMIT_NEAR_DIST), 0, 1);
    const bottomRatio = THREE.MathUtils.lerp(BUBBLE_BOTTOM_LIMIT_NEAR_RATIO, BUBBLE_BOTTOM_LIMIT_FAR_RATIO, t);
    const maxBottomPx = window.innerHeight * bottomRatio;
    const clampedBottom = Math.min(yBottomWithOffset, maxBottomPx);
    this.bubble.style.left = `${x}px`;
    this.bubble.style.top = `${clampedBottom}px`;
    this.bubble.style.transform = `translate(-50%, -100%) scale(${scale})`;
  }
} */
// 기본 NPC 컨트롤러 생성(기본 1명)
// const baseController = new NpcController(npc, npc.dialogLines);
// controllers.push(baseController);

// 개별 NPC 업데이트(회전/타이핑/프리뷰/사라짐/입모션)
function updateNpc(targetNpc, s, delta) {
  const playerPos = camera.position;
  const distance = playerPos.distanceTo(targetNpc.position);

  // 자동 회전(대화 중이 아닐 때 가까우면 살짝 바라보기)
  if (!s.rotating && !s.isDialogOpen && distance < AUTO_FACE_DISTANCE) {
    const dx = playerPos.x - targetNpc.position.x;
    const dz = playerPos.z - targetNpc.position.z;
    const targetYaw = Math.atan2(dx, dz);
    let deltaYaw = targetYaw - targetNpc.rotation.y;
    while (deltaYaw > Math.PI) deltaYaw -= 2 * Math.PI;
    while (deltaYaw < -Math.PI) deltaYaw += 2 * Math.PI;
    const turnSpeed = 2.5;
    targetNpc.rotation.y += Math.max(Math.min(deltaYaw, turnSpeed * delta), -turnSpeed * delta);
  }

  // 대화 시작 시 회전 애니메이션
  if (s.rotating) {
    const elapsed = clock.getElapsedTime() - s.rotateStartTime;
    if (elapsed > 0.2) {
      const progress = Math.min((elapsed - 0.2) / 0.8, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      let deltaYaw = s.rotateTarget - targetNpc.rotation.y;
      while (deltaYaw > Math.PI) deltaYaw -= 2 * Math.PI;
      while (deltaYaw < -Math.PI) deltaYaw += 2 * Math.PI;
      targetNpc.rotation.y += deltaYaw * easeOut * 0.8;
      if (progress >= 1) s.rotating = false;
    }
  }

  // 말풍선 위치 갱신
  updateNpcBubblePosition(targetNpc, s);

  // 대화가 열려있지 않으면 종료
  if (!s.isDialogOpen) return;

  const now = clock.getElapsedTime() * 1000;
  const elapsedMs = now - s.typingStartTime;
  const fullText = s.lines[s.currentLineIndex] ?? '';

  // 시작 지연 → 프리뷰
  if (now - s.startDelayStartMs < START_DELAY_MS) {
    s.isPreviewing = true;
    s.text.textContent = PREVIEW_TEXT;
    return;
  }

  // 타이핑 시작
  if (!s.isTyping && !s.isLineHold && !s.isLineGap && s.currentLineIndex < s.lines.length) {
    if (!s.isConversationEnding) {
      s.isTyping = true;
      s.lastTypingTime = (now - s.typingStartTime) - s.typingSpeed;
    }
  }

  // 거리 프리뷰
  if (PREVIEW_DOTS) {
    let wantPreview = s.isPreviewing;
    if (!s.isPreviewing && distance > BUBBLE_HIDE_DISTANCE + PREVIEW_HYSTERESIS) wantPreview = true;
    else if (s.isPreviewing && distance < BUBBLE_HIDE_DISTANCE - PREVIEW_HYSTERESIS) wantPreview = false;
    if (wantPreview !== s.isPreviewing) {
      if (s.previewSwitchDueMs === 0) s.previewSwitchDueMs = now + PREVIEW_STABLE_MS;
      if (now >= s.previewSwitchDueMs) { s.isPreviewing = wantPreview; s.previewSwitchDueMs = 0; }
    } else s.previewSwitchDueMs = 0;
    if (s.isPreviewing) s.text.textContent = PREVIEW_TEXT;
  }

  // 타이핑/라인 전환
  if (s.isTyping) {
    if (s.typingIndex < fullText.length) {
      const currentChar = fullText[s.typingIndex];
      if (currentChar === ' ') {
        if (!s.isPaused) { s.isPaused = true; s.pauseStartTime = elapsedMs; }
        if (elapsedMs - s.pauseStartTime >= 600) { s.typingIndex++; s.isPaused = false; s.lastTypingTime = elapsedMs; }
      } else {
        if (!s.isPaused) {
          const sinceLast = elapsedMs - s.lastTypingTime;
          if (sinceLast >= s.typingSpeed) { s.typingIndex++; s.lastTypingTime = elapsedMs; }
        }
      }
      let display = '';
      for (let i = 0; i < s.typingIndex; i++) display += fullText[i];
      if (!s.isPreviewing) s.text.textContent = display;
    }
    if (s.typingIndex >= fullText.length) { if (!s.isLineHold && !s.isLineGap) { s.isLineHold = true; s.linePhaseStartMs = now; } s.isTyping = false; }
  } else {
    if (s.isLineHold && now - s.linePhaseStartMs >= LINE_HOLD_MS) { s.isLineHold = false; s.isLineGap = true; s.linePhaseStartMs = now; s.text.textContent = ''; }
    if (s.isLineGap && now - s.linePhaseStartMs >= LINE_GAP_MS) {
      s.isLineGap = false; s.typingIndex = 0; const eNow = now - s.typingStartTime; s.lastTypingTime = eNow - s.typingSpeed;
      if ((s.currentLineIndex + 1) < s.lines.length) { s.currentLineIndex++; s.isTyping = true; }
      else {
        if (!s.isDialogFadingOut) {
          s.isDialogFadingOut = true; s.isConversationEnding = true; s.currentLineIndex = s.lines.length;
          s.bubble.style.transition = `opacity ${DIALOG_FADE_MS}ms ease-out, transform .3s ease-out`;
          s.bubble.style.opacity = '0';
          setTimeout(() => {
            s.bubble.style.display = 'none'; s.isDialogOpen = false; s.isDialogFadingOut = false;
            s.isTyping = false; s.isLineHold = false; s.isLineGap = false; s.isPaused = false; s.isPreviewing = false;
            s.typingIndex = 0; s.typingStartTime = 0; s.startDelayStartMs = 0; s.isConversationEnding = false;
            targetNpc.scale.set(1,1,1);
          }, DIALOG_FADE_MS + 20);
        }
        targetNpc.scale.set(1,1,1);
      }
    }
  }

  // 입 모션
  if (!s.isPreviewing && (s.isTyping || s.isPaused)) {
    const timeSinceLast = elapsedMs - s.lastTypingTime;
    if (s.isTyping && !s.isPaused) {
      const charProgress = timeSinceLast / s.typingSpeed;
      const curCh = (s.lines[s.currentLineIndex] ?? '')[s.typingIndex - 1];
      const isText = curCh && curCh !== ' ' && curCh !== '.' && curCh !== ',' && curCh !== '?' && curCh !== '!';
      if (isText && charProgress >= 0 && charProgress <= 0.5) {
        const scale = 1.0 + 0.1 * Math.sin(charProgress * Math.PI / 0.5);
        targetNpc.scale.set(scale, scale, scale);
      } else {
        targetNpc.scale.set(1,1,1);
      }
    } else if (s.isPaused) {
      const pauseProgress = (elapsedMs - s.pauseStartTime) / 600;
      if (pauseProgress >= 0 && pauseProgress <= 0.3) {
        const scale = 1.0 + 0.08 * Math.sin(pauseProgress * Math.PI / 0.3);
        targetNpc.scale.set(scale, scale, scale);
      } else {
        targetNpc.scale.set(1,1,1);
      }
    }
  } else {
    targetNpc.scale.set(1,1,1);
  }
}

// 플레이어 시작 거리(요청: 조금 더 멀리)
// const PLAYER_START_DIST = 90;
const PLAYER_START_DIST = 68;

// NPC가 태양 방향(주광)으로 바라보도록 정렬하고, 그 방향 선상에 플레이어 시작점 배치
function alignNpcToSunAndPlacePlayer() {
  // 태양의 위치 벡터(조명 위치 기준) → 하늘 방향
  const sunVec = dir.position.clone().normalize();
  // NPC가 태양을 바라보도록 yaw 설정
  const sunYaw = Math.atan2(sunVec.x, sunVec.z);
  // NPC가 태양(플레이어) 쪽을 바라보도록 회전
  npc.rotation.y = sunYaw;

  // NPC 위치에서 태양 반대 방향으로 일정 거리 떨어진 곳에 플레이어 시작
  const startOffset = sunVec.clone().multiplyScalar(PLAYER_START_DIST);
  const startPos = npc.position.clone().sub(startOffset);
  camera.position.set(startPos.x, playerHeight, startPos.z);
  camera.lookAt(npc.position);
}

// 추가 NPC 스폰(요청: 빨주노초파남보 등 단색 패널)
function spawnExtraNpcs() {
  const colors = [
    0xff3b30, // 빨강
    // 2명만 테스트(빨강만 추가)
  ];
  const colorLines = [
    ["빨강 NPC입니다.", "열정이 넘치죠!"]
  ];
  const radius = 18;
  const baseY = npcHeight / 2;
  colors.forEach((col, idx) => {
    // 개별 머티리얼(앞/뒤 색, 옆면은 연한 회색)
    const front = new THREE.MeshStandardMaterial({ color: col, side: THREE.FrontSide });
    const back  = new THREE.MeshStandardMaterial({ color: col, side: THREE.FrontSide });
    const side  = new THREE.MeshStandardMaterial({ color: 0xf0ede3 });
    const m = [side, side, side, side, front, back];
    const card = new THREE.Mesh(npcGeo, m);
    const ang = (idx / colors.length) * Math.PI * 2;
    card.position.set(Math.cos(ang) * radius, baseY, Math.sin(ang) * radius - 5);
    card.castShadow = true;
    // 원의 중심을 대략 (0, 0, -5) 근방에 두어 기본 NPC 주변에 배치
    card.rotation.y = -ang + Math.PI; // 원의 중심을 바라보도록
    scene.add(card);
    npcs.push(card);
    // 개별 대사 설정
    card.dialogLines = colorLines[idx % colorLines.length];
    const ctrl = new NpcController(card, card.dialogLines);
    controllers.push(ctrl);
  });
}

// src 폴더 내 이미지 자동 적용 (존재하는 첫 번째 파일 사용)
loadFirstExistingTexture([
  './src/npc.png.png',
  './src/npc.png',
  './src/npc.jpg',
  './src/npc.jpeg',
  './src/npc.webp'
]).then((res) => {
  if (res) {
    const { tex, path } = res;
    tex.colorSpace = THREE.SRGBColorSpace;
    frontMat.map = tex;
    frontMat.needsUpdate = true;
    console.log('NPC 텍스처 적용됨:', path);
  } else {
    console.warn('src 폴더에 npc 이미지가 없어 플레이스홀더 사용');
  }
});

function makePaperTexture() {
  const w = 256, h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');

  // 바탕색
  ctx.fillStyle = '#f7f4ea';
  ctx.fillRect(0, 0, w, h);

  // 은은한 세로 그라데이션
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(0,0,0,0.035)');
  grad.addColorStop(1, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // 가장자리 질감 약간 추가
  ctx.strokeStyle = 'rgba(0,0,0,0.06)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, w - 2, h - 2);

  return new THREE.CanvasTexture(canvas);
}

async function loadFirstExistingTexture(paths) {
  for (const p of paths) {
    try {
      const tex = await new Promise((resolve, reject) => {
        texLoader.load(p, resolve, undefined, reject);
      });
      return { tex, path: p };
    } catch (_) {
      // 다음 후보로 진행
    }
  }
  return null;
}

// 잔디 텍스처 자동 적용
async function applyGrassTextureToGround() {
  // 선택: 색상 텍스처만 사용하고 PBR 보조맵(normal/roughness/ao/height)은 시도하지 않기
  // 로그 404를 줄이고 간단한 잔디를 원할 때 false로 둡니다
  const LOAD_OPTIONAL_PBR_MAPS = false;
  // 후보 이름/확장자 목록(일반 PBR 명명 규칙 포함)
  // 확장자 탐색 우선순위: 현재 프로젝트는 png가 많으므로 png를 먼저 시도해 404를 줄임
  const exts = ['png','jpg','jpeg','webp'];
  const make = (baseNames) => baseNames.flatMap(n => exts.map(e => `./src/textures/${n}.${e}`));

  // 컬러 텍스처: 사용자 로컬(ambientCG Grass 008) → 폴백(원격)
  const baseColorPaths = [
    './src/textures/Grass008_2K-PNG_Color.png',
    './src/textures/Grass008_1K-PNG_Color.png',
    './src/textures/Grass008_2K-JPG_Color.jpg',
    './src/textures/Grass008_1K-JPG_Color.jpg',
    './src/textures/grass.png',
    'https://threejs.org/examples/textures/terrain/grasslight-big.jpg'
  ];
  const normalPaths    = make([
    'Grass01_1K_Normal','Grass01_2K_Normal','Grass01_Normal',
    'Normal','normal','NormalGL','normalGL','NormalDX','normalDX',
    'grass_normal','grass_norm'
  ]);
  const roughPaths     = make([
    'Grass01_1K_Roughness','Grass01_2K_Roughness','Grass01_Roughness',
    'Roughness','roughness','grass_roughness','grass_rough'
  ]);
  const aoPaths        = make([
    'Grass01_1K_AO','Grass01_2K_AO','Grass01_AO',
    'AO','ao','ambient_occlusion','ambientOcclusion','grass_ao'
  ]);
  const heightPaths    = make([
    // 가장 일반적인 이름부터 시도
    'Grass01_1K_Height','Grass01_2K_Height','Grass01_Height',
    'grass_height','height','Height',
    // displacement 계열은 프로젝트에 없을 수 있으니 후순위로 두어 404를 줄임
    'displacement','Displacement'
  ]);

  const loadOne = async (paths) => {
    for (const p of paths) {
      try {
        const t = await new Promise((resolve, reject) => texLoader.load(p, resolve, undefined, reject));
        if (t) return t;
      } catch (_) {}
    }
    return null;
  };

  // 기본 컬러(또는 단일 이미지) 우선 시도
  const colorTex = await loadOne(baseColorPaths);
  // ambientCG Grass 008 명칭 우선 추가
  const normalCandidates = [
    './src/textures/Grass008_2K-PNG_NormalDX.png',
    './src/textures/Grass008_2K-PNG_NormalGL.png',
    './src/textures/Grass008_1K-PNG_NormalDX.png',
    './src/textures/Grass008_1K-PNG_NormalGL.png'
  ];
  const roughCandidates = [
    './src/textures/Grass008_2K-PNG_Roughness.png',
    './src/textures/Grass008_1K-PNG_Roughness.png'
  ];
  const aoCandidates = [
    './src/textures/Grass008_2K-PNG_AmbientOcclusion.png',
    './src/textures/Grass008_1K-PNG_AmbientOcclusion.png'
  ];
  const heightCandidates = [
    './src/textures/Grass008_2K-PNG_Displacement.png',
    './src/textures/Grass008_1K-PNG_Displacement.png'
  ];

  const normalTex = LOAD_OPTIONAL_PBR_MAPS ? (await loadOne(normalCandidates) || await loadOne(normalPaths)) : null;
  const roughTex  = LOAD_OPTIONAL_PBR_MAPS ? (await loadOne(roughCandidates)  || await loadOne(roughPaths))  : null;
  const aoTex     = LOAD_OPTIONAL_PBR_MAPS ? (await loadOne(aoCandidates)     || await loadOne(aoPaths))     : null;
  const heightTex = LOAD_OPTIONAL_PBR_MAPS ? (await loadOne(heightCandidates) || await loadOne(heightPaths)) : null; // bump용 보조

  if (!colorTex) {
    console.warn('잔디 텍스처를 찾지 못해 기본 색상을 유지합니다.');
    return;
  }

  // 공통 타일 반복 설정
  const repeatX = GROUND_SIZE_X / 6;
  const repeatZ = GROUND_SIZE_Z / 6;

  const setRepeat = (t, isColor = false) => {
    if (!t) return;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatZ);
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
  };

  setRepeat(colorTex, true);
  setRepeat(normalTex);
  setRepeat(roughTex);
  setRepeat(aoTex);
  setRepeat(heightTex);

  ground.material = new THREE.MeshStandardMaterial({
    map: colorTex,
    normalMap: normalTex || null,
    roughnessMap: roughTex || null,
    aoMap: aoTex || null,
    bumpMap: heightTex || null,
    bumpScale: heightTex ? 0.05 : 0,
    roughness: 1,
    metalness: 0
  });
  ground.material.needsUpdate = true;
  console.log('잔디 텍스처 적용 완료 (PBR 맵 포함 가능)');
}

// 하늘 배경: 로컬 이미지가 있으면 큐브맵/Equirect 사용, 없으면 그라데이션 스카이돔
async function applySkyBackground() {
  // 1) HDRI(.hdr/.exr) 우선: 있으면 환경/배경 모두 적용
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tryLoadHDR = async (path) => new Promise((resolve) => {
    new RGBELoader().load(path, (hdrTex) => {
      const env = pmrem.fromEquirectangular(hdrTex).texture;
      hdrTex.dispose();
      resolve(env);
    }, undefined, () => resolve(null));
  });
  const tryLoadEXR = async (path) => new Promise((resolve) => {
    new EXRLoader().load(path, (exrTex) => {
      const env = pmrem.fromEquirectangular(exrTex).texture;
      exrTex.dispose();
      resolve(env);
    }, undefined, () => resolve(null));
  });

  let envMap = null;
  envMap = await tryLoadHDR('./src/textures/sky.hdr');
  if (!envMap) envMap = await tryLoadEXR('./src/textures/sky.exr');
  if (!envMap) envMap = await tryLoadEXR('./src/textures/sky1.exr');
  if (!envMap) envMap = await tryLoadEXR('./src/textures/sky2.exr');
  if (envMap) {
    scene.environment = envMap;
    scene.background = envMap; // 배경도 동일하게
    return;
  }

  // 2) equirect 이미지(jpg/png)로 배경만 적용
  const eqCandidates = ['./src/textures/sky.jpg', './src/textures/sky.png'];
  const loadImageTexture = (url) => new Promise((resolve, reject) => {
    texLoader.load(url, resolve, undefined, reject);
  });
  for (const p of eqCandidates) {
    try {
      const tex = await loadImageTexture(p);
      if (tex) {
        tex.mapping = THREE.EquirectangularReflectionMapping;
        tex.colorSpace = THREE.SRGBColorSpace;
        scene.background = tex;
        return;
      }
    } catch (_) {}
  }

  // 2) 로컬에 없으면 그라데이션 스카이돔 생성
  const skyGeo = new THREE.SphereGeometry(3000, 48, 32);
  // 뒷면을 보이게 하고, 단순 그라데이션 텍스처 사용
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 2; skyCanvas.height = 2;
  const sctx = skyCanvas.getContext('2d');
  const grad = sctx.createLinearGradient(0, 0, 0, 2);
  grad.addColorStop(0, '#a7c7ff'); // 위쪽 밝은 하늘
  grad.addColorStop(1, '#e7f0ff'); // 수평선 근처
  sctx.fillStyle = grad; sctx.fillRect(0, 0, 2, 2);
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.renderOrder = -1;
  scene.add(skyMesh);
}

// UI elements
const interactBtn = document.getElementById("interactBtn");
const dialog = document.getElementById("dialog");
const dialogText = document.getElementById("dialogText");
const dialogClose = document.getElementById("dialogClose");
// 닫기 버튼 숨김 및 안전 가드
if (dialogClose) {
  dialogClose.style.display = "none";
}
let showInteract = false;
let isDialogOpen = false;

function setInteractVisible(visible) {
  if (visible === showInteract) return;
  showInteract = visible;
  interactBtn.classList.toggle("hidden", !visible);
}

// Controls
const controls = new PointerLockControls(camera, document.body);
const uiStart = document.getElementById("start");
const blurOverlay = document.getElementById("blur-overlay");

uiStart.addEventListener("click", () => {
  // 배경음 시작
  if (!isBgmLoaded) {
    loadAndPlayBGM();
  }
  
  // 블러 오버레이 페이드아웃
  if (blurOverlay) {
    blurOverlay.classList.add('fade-out');
    setTimeout(() => {
      if (blurOverlay.parentNode) {
        blurOverlay.parentNode.removeChild(blurOverlay);
      }
    }, 800);
  }
  
  // 조준점 표시
  const reticle = document.getElementById('reticle');
  if (reticle) {
    setTimeout(() => {
      reticle.classList.add('visible');
    }, 800); // 블러가 사라진 후 조준점 표시
  }
  
  // GitHub Pages에서 키보드 이벤트가 제대로 작동하도록 포커스 강제 설정
  setTimeout(() => {
    ensureFocus();
    console.log("게임 시작 시 포커스 설정");
  }, 100);
  
  controls.lock();
});

controls.addEventListener("lock", () => {
  document.getElementById("ui").classList.add("hidden");
});

controls.addEventListener("unlock", () => {
  document.getElementById("ui").classList.remove("hidden");
  // 마우스 잠금 해제 시에도 포커스 재설정
  setTimeout(() => {
    ensureFocus();
  }, 100);
});

// Movement
const keyState = { forward: false, backward: false, left: false, right: false, jump: false, run: false };

// GitHub Pages에서 키보드 이벤트가 제대로 작동하도록 포커스 강제 설정
function ensureFocus() {
  if (document.activeElement !== document.body) {
    document.body.focus();
  }
}

// 페이지 클릭 시 포커스 설정
document.addEventListener("click", ensureFocus);
document.addEventListener("mousedown", ensureFocus);

// 키보드 이벤트 리스너 (GitHub Pages 호환성 개선)
document.addEventListener("keydown", (e) => {
  // 포커스 확인 및 설정
  ensureFocus();
  
  switch (e.code) {
    case "KeyW": keyState.forward = true; break;
    case "KeyS": keyState.backward = true; break;
    case "KeyA": keyState.left = true; break;
    case "KeyD": keyState.right = true; break;
    case "Space": keyState.jump = true; break;
    case "ShiftLeft":
    case "ShiftRight": keyState.run = true; break;
    case "KeyM": toggleBGM(); break; // M키로 음악 on/off
  }
});

document.addEventListener("keyup", (e) => {
  // 포커스 확인 및 설정
  ensureFocus();
  
  switch (e.code) {
    case "KeyW": keyState.forward = false; break;
    case "KeyS": keyState.backward = false; break;
    case "KeyA": keyState.left = false; break;
    case "KeyD": keyState.right = false; break;
    case "Space": keyState.jump = false; break;
    case "ShiftLeft":
    case "ShiftRight": keyState.run = false; break;
  }
});

// Physics
let velocityY = 0;
const playerHeight = 1.6;
const gravity = -25;
const walkSpeed = 4.0;
const runMultiplier = 1.8;
const jumpVelocity = 8.5;
let isGrounded = false;

const clock = new THREE.Clock();

function updatePlayer(delta) {
  const direction = new THREE.Vector3();
  const right = new THREE.Vector3();
  camera.getWorldDirection(direction);
  direction.y = 0;
  direction.normalize();
  right.crossVectors(direction, new THREE.Vector3(0, 1, 0)).normalize();

  const speed = walkSpeed * (keyState.run ? runMultiplier : 1);

  let forward = 0;
  let strafe = 0;
  if (keyState.forward) forward += 1;
  if (keyState.backward) forward -= 1;
  if (keyState.right) strafe += 1;
  if (keyState.left) strafe -= 1;

  const length = Math.hypot(forward, strafe);
  if (length > 0) {
    forward /= length;
    strafe /= length;
  }

  controls.moveForward(forward * speed * delta);
  controls.moveRight(strafe * speed * delta);

  velocityY += gravity * delta;
  let newY = camera.position.y + velocityY * delta;

  const groundY = playerHeight;
  if (newY < groundY) {
    newY = groundY;
    velocityY = 0;
    isGrounded = true;
  } else {
    isGrounded = false;
  }

  if (isGrounded && keyState.jump) {
    velocityY = jumpVelocity;
    isGrounded = false;
  }

  camera.position.y = newY;
}

// Interaction
const INTERACT_DISTANCE = 4.5; // 더 가까이 가야 뜨도록 조정
const AUTO_FACE_DISTANCE = 5.0; // 더 가까이 가야 NPC가 쳐다봄

// 말풍선 높이 조절용 상수 (사용자가 손쉽게 수정)
const BUBBLE_WORLD_OFFSET = -0.2; // 월드 오프셋은 0으로(거리 영향 제거)
// 화면 픽셀 오프셋(세로): "말풍선의 바닥(꼬리 기준)"을 NPC 머리보다 얼마나 위로 올릴지
// 양수일수록 위로 이동 (바닥 y에서 이 값을 빼서 위로 올림)
const BUBBLE_BOTTOM_OFFSET_PX = -200;
const BUBBLE_HIDE_DISTANCE = 6.0; // 이 거리보다 멀어지면 말풍선 숨김
// 크기 스케일 옵션 (거리와 함께 자연스럽게 변화시킬지 결정)
const BUBBLE_SCALE_WITH_DISTANCE = true; // true면 거리 따라 크기 변화
const BUBBLE_BASE_DIST = 4.0; // 이 거리에서 1.0배
const BUBBLE_MIN_SCALE = 0.6; // 너무 멀어져도 이 배율보다 작아지지 않음
const BUBBLE_MAX_SCALE = 2.4; // 더 가까이 가면 더 크게 보이도록 상향

// 말풍선 하단 클램프(거리 기반): 멀어질수록 더 아래까지 허용하되 바닥까지는 가지 않게
const BUBBLE_BOTTOM_LIMIT_NEAR_RATIO = 0.88; // 가까울 때 허용 하한(화면 높이 비율)
const BUBBLE_BOTTOM_LIMIT_FAR_RATIO  = 0.97; // 충분히 멀 때 허용 하한(바닥 근처)
const BUBBLE_BOTTOM_LIMIT_NEAR_DIST  = 3.0;  // 이 거리 이하는 near 비율 유지
const BUBBLE_BOTTOM_LIMIT_FAR_DIST   = 12.0; // 이 거리 이상은 far 비율 고정

// NPC 머리 기준으로 말풍선 바닥이 아래로 내려갈 수 있는 최대치(화면 px)
// 너무 멀어질 때도 머리와의 이격이 과하게 벌어지지 않게 제한
const BUBBLE_MAX_DOWN_FROM_HEAD_NEAR_PX = 70;  // 가까울 때 허용치
const BUBBLE_MAX_DOWN_FROM_HEAD_FAR_PX  = 140; // 멀 때 허용치

// 텍스트 크기 제한(px)
const BUBBLE_TEXT_BASE_PX = 14;   // 기본 폰트 크기
const BUBBLE_TEXT_MAX_PX = 16;    // 가까울 때 최대 폰트 크기
const BUBBLE_TEXT_MIN_PX = 12;    // 멀 때 최소 폰트 크기

// 프리뷰(멀리 있을 때) 설정
const PREVIEW_TEXT = ". . .";    // 멀리 있을 때 표시할 텍스트(띄어쓰기 포함)
const PREVIEW_FONT_PX = 22;       // 프리뷰일 때 폰트 크기
let isPreviewing = false;         // 현재 프리뷰 모드 상태
const PREVIEW_HYSTERESIS = 0.6;  // 프리뷰 전환 히스테리시스(미터)
const PREVIEW_STABLE_MS = 180;   // 전환 안정 시간(ms)
let previewSwitchDueMs = 0;      // 전환 예정 시각(안정화용)

// 말풍선 스케일 상태(히스테리시스용)
let bubbleScaleState = 1.0;

// 아주 멀어지면 말풍선을 사라지게 하는 설정(프리뷰보다 더 멀 때)
const VANISH_DOTS = true;             // 너무 멀면 말풍선도 숨김
const BUBBLE_VANISH_DISTANCE = 8.0;   // 이 거리부터 사라짐 고려 시작
const VANISH_HYSTERESIS = 0.8;        // 히스테리시스(미터)
const VANISH_STABLE_MS = 180;         // 전환 안정 시간(ms)
let isBubbleVanished = false;         // 현재 사라짐 상태
let vanishSwitchDueMs = 0;            // 전환 예정 시각(안정화용)

// 대사 재생 관련 상수/상태
const LINE_HOLD_MS = 1200; // 문장 타이핑이 끝난 뒤 화면에 유지되는 시간
const LINE_GAP_MS = 150;  // 지운 뒤 다음 문장 시작까지의 지연(전환 텀)
const START_DELAY_MS = 350; // 대화 시작 전 살짝 대기
let dialogQueue = []; // 문자열 배열
let currentLineIndex = 0;
let isLineHold = false; // 문장 유지 단계
let isLineGap = false;  // 다음 문장 전환 대기 단계
let linePhaseStartMs = 0; // 현재 단계 시작 시간(ms)
let isDialogFadingOut = false; // 모든 대사 종료 후 페이드아웃 상태
const DIALOG_FADE_MS = 400; // 페이드아웃 시간
const PREVIEW_DOTS = true; // 멀리 있어도 '...' 프리뷰 표시 여부

let isInDialogMode = false;
let dialogTargetRotation = 0;
let dialogStartTime = 0;
let activeNpc = null; // 대화 및 말풍선/입모션의 대상 NPC
let isTyping = false;
let typingIndex = 0;
let typingSpeed = 130; // ms per character (조금 더 빠르게)
let typingStartTime = 0;
let originalNpcScale = 1.0;
let lastTypingTime = 0; // 마지막 타이핑 시간
let pauseStartTime = 0; // 일시정지 시작 시간
let isPaused = false; // 일시정지 상태
let startDelayStartMs = 0; // 시작 지연 타이머

// 종료 상태 플래그
let isConversationEnding = false;

// 꽃가루 효과 관련 변수
let confettiParticles = [];
let isConfettiActive = false;
let confettiStartTime = 0;

// 배경음 로드 및 재생
async function loadAndPlayBGM() {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    const bgmFiles = [
      './src/bgm.mp3',
      './src/bgm.ogg', 
      './src/bgm.wav',
      './src/music.mp3',
      './src/background.mp3'
    ];
    
    let audioBuffer = null;
    for (const file of bgmFiles) {
      try {
        const response = await fetch(file);
        if (response.ok) {
          const arrayBuffer = await response.arrayBuffer();
          audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
          console.log('배경음 로드 성공:', file);
          break;
        }
      } catch (error) {
        continue;
      }
    }
    
    if (!audioBuffer) {
      console.warn('배경음 파일을 찾을 수 없습니다. src 폴더에 bgm.mp3 파일을 추가해주세요.');
      return;
    }
    
    bgmSource = audioContext.createBufferSource();
    bgmSource.buffer = audioBuffer;
    bgmSource.loop = true;
    
    const gainNode = audioContext.createGain();
    gainNode.gain.value = 0.3;
    
    bgmSource.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    bgmSource.start(0);
    isBgmLoaded = true;
    console.log('배경음 재생 시작 (반복 재생)');
    
  } catch (error) {
    console.warn('배경음 로드 실패:', error);
  }
}

// 배경음 정지
function stopBGM() {
  if (bgmSource) {
    bgmSource.stop();
    bgmSource = null;
    isBgmLoaded = false;
  }
}

// 배경음 일시정지/재개
function toggleBGM() {
  if (bgmSource) {
    if (bgmSource.playbackState === 'suspended') {
      bgmSource.resume();
    } else {
      bgmSource.suspend();
    }
  }
}

// HTML 타이핑 중 미완성 태그가 보이지 않게 처리하고, <br> 표기를 안전하게 유지
function htmlUntilIndexPreservingTags(text, endIndex) {
  const slice = text.slice(0, endIndex);
  const lastLt = slice.lastIndexOf('<');
  const lastGt = slice.lastIndexOf('>');
  let out = slice;
  if (lastLt > lastGt) {
    out = slice.slice(0, lastLt); // 미완성 태그는 잘라냄
  }
  // 다양한 형태의 br을 통일
  out = out.replace(/<br\s*\/?\s*>/gi, '<br/>');
  return out;
}

// 방금 타이핑된 위치가 HTML 태그나 엔티티 내부가 아니고, 의미있는 글자인지 판별
function isVisibleTypedChar(text, idx) {
  if (idx < 0) return false;
  const upto = text.slice(0, idx + 1);
  const lastLt = upto.lastIndexOf('<');
  const lastGt = upto.lastIndexOf('>');
  if (lastLt > lastGt) return false; // 태그 내부
  const lastAmp = upto.lastIndexOf('&');
  const lastSemi = upto.lastIndexOf(';');
  if (lastAmp > lastSemi) return false; // 엔티티 내부
  const ch = text[idx];
  if (!ch) return false;
  if (/\s/.test(ch)) return false; // 공백류
  if (/[.,!?]/.test(ch)) return false; // 구두점은 제외
  return true;
}

// 꽃가루 효과 생성
function createConfetti() {
  isConfettiActive = true;
  confettiStartTime = clock.getElapsedTime();
  confettiParticles = [];
  
  // NPC 위치에서 꽃가루 생성
  const npcPos = (activeNpc || npcs[0]).position.clone();
  const particleCount = 250;
  
  for (let i = 0; i < particleCount; i++) {
    const particle = {
      position: new THREE.Vector3(
        npcPos.x + (Math.random() - 0.5) * 2,
        npcPos.y + 1 + Math.random() * 2,
        npcPos.z + (Math.random() - 0.5) * 2
      ),
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 8,
        Math.random() * 6 + 2,
        (Math.random() - 0.5) * 8
      ),
      color: new THREE.Color().setHSL(Math.random(), 0.8, 0.6),
      size: Math.random() * 0.5 + 1,
      life: 0,
      maxLife: Math.random() * 2 + 2
    };
    confettiParticles.push(particle);
  }
}

// 꽃가루 업데이트 및 렌더링
function updateConfetti(delta) {
  if (!isConfettiActive) return;
  
  const elapsed = clock.getElapsedTime() - confettiStartTime;
  
  // 꽃가루 지속 시간 (3초 후 종료)
  if (elapsed > 5) {
    isConfettiActive = false;
    confettiParticles = [];
    return;
  }
  
  // 중력 적용
  const gravity = new THREE.Vector3(0, -9.8, 0);
  
  confettiParticles.forEach(particle => {
    particle.velocity.add(gravity.clone().multiplyScalar(delta));
    particle.position.add(particle.velocity.clone().multiplyScalar(delta));
    particle.life += delta;
  });
  
  // 화면에 꽃가루 렌더링 (간단한 점으로 표시)
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.canvas.width = window.innerWidth;
  ctx.canvas.height = window.innerHeight;
  ctx.canvas.style.position = 'fixed';
  ctx.canvas.style.top = '0';
  ctx.canvas.style.left = '0';
  ctx.canvas.style.pointerEvents = 'none';
  ctx.canvas.style.zIndex = '9999';
  document.body.appendChild(ctx.canvas);
  
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  
  confettiParticles.forEach(particle => {
    if (particle.life >= particle.maxLife) return;
    
    const screenPos = particle.position.clone().project(camera);
    if (screenPos.z >= 1) return;
    
    const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-screenPos.y * 0.5 + 0.5) * window.innerHeight;
    
    const alpha = 1 - (particle.life / particle.maxLife);
    const size = particle.size * 20;
    
    ctx.save();
    ctx.globalAlpha = alpha;
    const hsl = {};
    particle.color.getHSL(hsl);
    ctx.fillStyle = `hsl(${hsl.h * 360}, 80%, 60%)`;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  
  // 다음 프레임에서 캔버스 제거
  requestAnimationFrame(() => {
    if (ctx.canvas.parentNode) {
      ctx.canvas.parentNode.removeChild(ctx.canvas);
    }
  });
}

function updateInteraction(delta) {
  const playerPos = camera.position;
  // 최근접 NPC 탐색
  let nearest = npcs[0];
  let nearestDist = Infinity;
  for (const n of npcs) {
    const d = playerPos.distanceTo(n.position);
    if (d < nearestDist) { nearestDist = d; nearest = n; }
  }
  const distance = nearestDist;

  // console.log("거리:", distance.toFixed(2));

  const within = distance < INTERACT_DISTANCE;
  setInteractVisible(within);

  // 대화 모드가 아닐 때만 자동 회전
  if (!isInDialogMode && distance < AUTO_FACE_DISTANCE) {
    // console.log("자동 회전 중!");
    const dx = playerPos.x - nearest.position.x;
    const dz = playerPos.z - nearest.position.z;
    const targetYaw = Math.atan2(dx, dz);
    const currentYaw = nearest.rotation.y;
    let deltaYaw = targetYaw - currentYaw;
    
    // 각도 차이를 -π ~ π 범위로 정규화
    while (deltaYaw > Math.PI) deltaYaw -= 2 * Math.PI;
    while (deltaYaw < -Math.PI) deltaYaw += 2 * Math.PI;
    
    const turnSpeed = 2.5;
    const newYaw = currentYaw + Math.max(Math.min(deltaYaw, turnSpeed * delta), -turnSpeed * delta);
    nearest.rotation.y = newYaw;
  }

  // 대화 모드일 때 부드러운 회전 애니메이션
  if (isInDialogMode && activeNpc) {
    const elapsed = clock.getElapsedTime() - dialogStartTime;
    if (elapsed > 0.2) { // 200ms 지연 후 시작
      const progress = Math.min((elapsed - 0.2) / 0.8, 1); // 0.8초 동안 회전
      const easeOut = 1 - Math.pow(1 - progress, 3); // ease-out 곡선
      
      // 현재 회전과 목표 회전 사이를 부드럽게 보간
      const currentYaw = activeNpc.rotation.y;
      let deltaYaw = dialogTargetRotation - currentYaw;
      
      // 각도 차이를 -π ~ π 범위로 정규화
      while (deltaYaw > Math.PI) deltaYaw -= 2 * Math.PI;
      while (deltaYaw < -Math.PI) deltaYaw += 2 * Math.PI;
      
      // 부드러운 회전 적용 (속도 증가)
      activeNpc.rotation.y += deltaYaw * easeOut * 0.8;
      
      // console.log("대화 모드 회전:", progress.toFixed(2), "deltaYaw:", deltaYaw.toFixed(3), "현재:", currentYaw.toFixed(3), "목표:", dialogTargetRotation.toFixed(3));
      
      if (progress >= 1) {
        isInDialogMode = false;
        // console.log("대화 모드 종료");
      }
    }
  }

  // 3D 말풍선 위치 업데이트
  if (!dialog.classList.contains("hidden")) {
    updateDialogPosition();
  }
  
  // 타이핑/프리뷰/라인 전환은 대화가 열려 있을 때만 동작
  if (isDialogOpen) {
    const now = clock.getElapsedTime() * 1000;
    const elapsed = now - typingStartTime; // ms 기준 통일
    const fullText = dialogQueue[currentLineIndex] ?? "";

    // 0) 시작 지연: 지연 동안엔 프리뷰 표기만
    if (now - startDelayStartMs < START_DELAY_MS) {
      isPreviewing = true;
      dialogText.innerHTML = PREVIEW_TEXT;
      return; // 아직 타이핑 시작 안 함
    }
    // 지연이 끝났으면 타이핑 활성화
    if (!isTyping && !isLineHold && !isLineGap && currentLineIndex < dialogQueue.length) {
      if (!isConversationEnding) {
        isTyping = true;
        // 타이핑 시작 기준으로 lastTypingTime 재설정(상대 시간)
        lastTypingTime = (now - typingStartTime) - typingSpeed;
      }
    }

    // 1) 거리 프리뷰: 멀어지면 언제든 '. . .' 로 (공간+시간 히스테리시스)
    if (PREVIEW_DOTS) {
      const distance = camera.position.distanceTo((activeNpc||nearest).position);
      const bubble = dialog.querySelector('.bubble');
      if (bubble) {
        const nowMs = now;
        let wantPreview = isPreviewing;
        if (!isPreviewing && distance > BUBBLE_HIDE_DISTANCE + PREVIEW_HYSTERESIS) {
          wantPreview = true;
        } else if (isPreviewing && distance < BUBBLE_HIDE_DISTANCE - PREVIEW_HYSTERESIS) {
          wantPreview = false;
        }
        // 시간 히스테리시스: 상태 변경은 일정 시간 유지된 후에 확정
        if (wantPreview !== isPreviewing) {
          if (previewSwitchDueMs === 0) previewSwitchDueMs = nowMs + PREVIEW_STABLE_MS;
          if (nowMs >= previewSwitchDueMs) {
            isPreviewing = wantPreview;
            previewSwitchDueMs = 0;
          }
        } else {
          previewSwitchDueMs = 0;
        }
        if (isPreviewing) dialogText.innerHTML = PREVIEW_TEXT;
      }
    }

    // 프리뷰보다 더 멀면 말풍선 자체를 숨김(히스테리시스 + 안정 시간)
    if (VANISH_DOTS) {
      const distance = camera.position.distanceTo(npc.position);
      const bubble = dialog.querySelector('.bubble');
      if (bubble) {
        const nowMs = now;
        let wantVanish = isBubbleVanished;
        if (!isBubbleVanished && distance > BUBBLE_VANISH_DISTANCE + VANISH_HYSTERESIS) {
          wantVanish = true;
        } else if (isBubbleVanished && distance < BUBBLE_VANISH_DISTANCE - VANISH_HYSTERESIS) {
          wantVanish = false;
        }
        if (wantVanish !== isBubbleVanished) {
          if (vanishSwitchDueMs === 0) vanishSwitchDueMs = nowMs + VANISH_STABLE_MS;
          if (nowMs >= vanishSwitchDueMs) {
            isBubbleVanished = wantVanish;
            vanishSwitchDueMs = 0;
            if (isBubbleVanished) {
              // 페이드아웃 후 숨김(프리뷰/타이핑 상태는 유지)
              bubble.style.transition = `opacity 0.25s ease-out, transform 0.25s ease-out`;
              bubble.style.opacity = '0';
              setTimeout(() => {
                if (isBubbleVanished) bubble.style.display = 'none';
              }, 260);
            } else {
              // 다시 보이게
              bubble.style.display = 'flex';
              requestAnimationFrame(() => {
                bubble.style.transition = `opacity 0.25s ease-out, transform 0.25s ease-out`;
                bubble.style.opacity = '1';
              });
            }
          }
        } else {
          vanishSwitchDueMs = 0;
        }
      }
    }

    // 2) 타이핑/단계 전환 로직
    if (isTyping) {
      if (typingIndex < fullText.length) {
        const currentChar = fullText[typingIndex];
        if (currentChar === " ") {
          if (!isPaused) { isPaused = true; pauseStartTime = elapsed; }
          if (elapsed - pauseStartTime >= 600) { typingIndex++; isPaused = false; lastTypingTime = elapsed; }
        } else {
          if (!isPaused) {
            const timeSinceLastChar = elapsed - lastTypingTime;
            if (timeSinceLastChar >= typingSpeed) { typingIndex++; lastTypingTime = elapsed; }
          }
        }
        const displayText = htmlUntilIndexPreservingTags(fullText, typingIndex);
        if (!isPreviewing) dialogText.innerHTML = displayText; // 프리뷰 중엔 덮어쓰지 않음
      }
      if (typingIndex >= fullText.length) { const nowMs = now; if (!isLineHold && !isLineGap) { isLineHold = true; linePhaseStartMs = nowMs; } isTyping = false; }
    } else {
      if (isLineHold && now - linePhaseStartMs >= LINE_HOLD_MS) { isLineHold = false; isLineGap = true; linePhaseStartMs = now; dialogText.innerHTML = ""; }
      if (isLineGap && now - linePhaseStartMs >= LINE_GAP_MS) {
        isLineGap = false; typingIndex = 0; const elapsedNow = now - typingStartTime; lastTypingTime = elapsedNow - typingSpeed;
        if (currentLineIndex + 1 < dialogQueue.length) { 
          // 꽃가루 효과 트리거 (4번째 대사가 끝날 때)
          if (currentLineIndex === 3) {
            createConfetti();
          }
          currentLineIndex++; 
          isTyping = true; 
        }
        else { const bubble = dialog.querySelector('.bubble'); if (bubble && !isDialogFadingOut) { isDialogFadingOut = true; isConversationEnding = true; currentLineIndex = dialogQueue.length; bubble.style.transition = `opacity ${DIALOG_FADE_MS}ms ease-out, transform .3s ease-out`; bubble.style.opacity = '0'; setTimeout(() => { bubble.style.display = 'none'; isDialogOpen = false; isDialogFadingOut = false; 
              // 대화 상태 완전 종료
              isTyping = false;
              isLineHold = false;
              isLineGap = false;
              isPaused = false;
              isPreviewing = false;
              typingIndex = 0;
              dialogQueue = [];
              typingStartTime = 0;
              startDelayStartMs = 0;
              isConversationEnding = false;
              // 입 모션 복원
              (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
              }, DIALOG_FADE_MS + 20); } }
         // 모든 문장 종료 이후 입 모션 정지
         (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
       }
     }
   }

  // 박스 크기 애니메이션 (입 모션)
  if (!isPreviewing && (isTyping || isPaused)) {
    const elapsedMs = clock.getElapsedTime() * 1000 - typingStartTime;
    const fullTextForMouth = dialogQueue[currentLineIndex] ?? "";

    if (isTyping && !isPaused) {
      const timeSinceLastChar = elapsedMs - lastTypingTime;
      const charProgress = timeSinceLastChar / typingSpeed; // 0~1 범위

      const isActualText = isVisibleTypedChar(fullTextForMouth, typingIndex - 1);

      if (isActualText && charProgress >= 0 && charProgress <= 0.5) {
        const scale = 1.0 + 0.1 * Math.sin(charProgress * Math.PI / 0.5);
        (activeNpc||nearest).scale.set(scale, scale, scale);
        if (charProgress >= 0.1 && charProgress <= 0.2) {
          const displayText = htmlUntilIndexPreservingTags(fullTextForMouth, typingIndex);
          dialogText.innerHTML = displayText;
        }
      } else {
        (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
      }
    } else if (isPaused) {
      const pauseProgress = (elapsedMs - pauseStartTime) / 600; // 0~1 범위
      if (pauseProgress >= 0 && pauseProgress <= 0.3) {
        const scale = 1.0 + 0.08 * Math.sin(pauseProgress * Math.PI / 0.3);
        (activeNpc||nearest).scale.set(scale, scale, scale);
      } else {
        (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
      }
    }
  }
  // 프리뷰 중일 때는 입 모션 정지(원래 크기 유지)
  if (isPreviewing) {
    (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
  }

  // 선택지 UI 위치 업데이트
  updateChoicesPosition();
  // 선택지 가시성 업데이트
  updateChoicesVisibility(distance);
}

function updateDialogPosition() {
  // 말풍선은 활성 NPC(대화 중) → 없으면 최근접 NPC 기준
  let anchor = activeNpc;
  if (!anchor) {
    let minD = Infinity; let pick = npcs[0];
    const cam = camera.position;
    for (const n of npcs) {
      const d = cam.distanceTo(n.position);
      if (d < minD) { minD = d; pick = n; }
    }
    anchor = pick;
  }
  const npcPos = anchor.position.clone();
  const cardHeight = (typeof npcHeight !== 'undefined' ? npcHeight : 2.0);
  // 스케일과 무관한 고정 머리 높이 기준(메쉬의 원래 높이 사용)
  const headWorld = new THREE.Vector3(npcPos.x, npcPos.y + cardHeight + BUBBLE_WORLD_OFFSET, npcPos.z);

  const bubble = dialog.querySelector('.bubble');
  if (!bubble) return;

  // 화면 좌표로 투영
  const screenPos = headWorld.clone().project(camera);
  if (screenPos.z >= 1) { bubble.style.display = 'none'; return; }

  const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
  const yBottom = (-screenPos.y * 0.5 + 0.5) * window.innerHeight; // 말풍선 바닥(머리 위치를 투영)

  // 크기 스케일(거리 기반 + 히스테리시스)
  let scale = 1.0;
  if (BUBBLE_SCALE_WITH_DISTANCE) {
    const dist = camera.position.distanceTo(anchor.position);
    const targetScale = THREE.MathUtils.clamp(BUBBLE_BASE_DIST / dist, BUBBLE_MIN_SCALE, BUBBLE_MAX_SCALE);
    const isGettingCloser = targetScale > bubbleScaleState;
    const lerpAlpha = isGettingCloser ? 0.35 : 0.12;
    bubbleScaleState = THREE.MathUtils.lerp(bubbleScaleState, targetScale, lerpAlpha);
    scale = bubbleScaleState;
  }

  const baseW = 240;
  bubble.style.width = `${baseW}px`;
  bubble.style.height = 'auto';
  bubble.style.minHeight = '60px';
  // 텍스트가 말풍선을 벗어나지 않도록 줄바꿈 규칙 적용
  if (dialogText) {
    dialogText.style.whiteSpace = 'normal';
    dialogText.style.wordBreak = 'break-word';
    dialogText.style.overflowWrap = 'break-word';
  }

  // 바닥 y를 오프셋(스케일 반영)으로 이동 후, 화면 하단 클램프
  const effectiveOffsetPx = BUBBLE_BOTTOM_OFFSET_PX * Math.max(scale, 0.6);
  let yBottomWithOffset = yBottom - effectiveOffsetPx;
  // NPC 머리 기준 최대 하강치(거리-보간)로 추가 제한
  const distForClamp = camera.position.distanceTo(anchor.position);
  const t2 = THREE.MathUtils.clamp(
    (distForClamp - BUBBLE_BOTTOM_LIMIT_NEAR_DIST) / (BUBBLE_BOTTOM_LIMIT_FAR_DIST - BUBBLE_BOTTOM_LIMIT_NEAR_DIST),
    0, 1
  );
  const maxDownPx = THREE.MathUtils.lerp(
    BUBBLE_MAX_DOWN_FROM_HEAD_NEAR_PX,
    BUBBLE_MAX_DOWN_FROM_HEAD_FAR_PX,
    t2
  );
  const maxBottomFromHead = yBottom + maxDownPx; // 머리에서 아래로 최대 하강치
  yBottomWithOffset = Math.min(yBottomWithOffset, maxBottomFromHead);
  // 거리 기반 하한 비율 보간(near~far)
  const t = THREE.MathUtils.clamp(
    (distForClamp - BUBBLE_BOTTOM_LIMIT_NEAR_DIST) / (BUBBLE_BOTTOM_LIMIT_FAR_DIST - BUBBLE_BOTTOM_LIMIT_NEAR_DIST),
    0,
    1
  );
  // 가깝고 멀 때 모두 NPC 머리 기준에서 너무 멀어지지 않도록 스케일 보정(멀수록 약간만 완화)
  const bottomRatio = THREE.MathUtils.lerp(
    BUBBLE_BOTTOM_LIMIT_NEAR_RATIO,
    BUBBLE_BOTTOM_LIMIT_FAR_RATIO,
    t
  );
  const maxBottomPx = window.innerHeight * bottomRatio;
  const clampedBottom = Math.min(yBottomWithOffset, maxBottomPx);

  bubble.style.left = `${x}px`;
  // translateY(-100%)이므로 top은 "바닥 y"로 설정하면 자동으로 위로 한 높이만큼 올라감
  bubble.style.top = `${clampedBottom}px`;
  bubble.style.transform = `translate(-50%, -100%) scale(${scale})`;
  bubble.style.display = 'flex';

  if (isPreviewing) {
    dialogText.style.fontSize = `${PREVIEW_FONT_PX}px`;
  } else {
    const scaledFont = BUBBLE_TEXT_BASE_PX * Math.min(scale, 1.4);
    const clampedFont = THREE.MathUtils.clamp(Math.round(scaledFont), BUBBLE_TEXT_MIN_PX, BUBBLE_TEXT_MAX_PX);
    dialogText.style.fontSize = `${clampedFont}px`;
  }
}

function rotateNpc180() {
  // console.log("rotateNpc180 호출됨!");
  
  // 대화 모드 시작
  isInDialogMode = true;
  dialogStartTime = clock.getElapsedTime();
  
  // 목표 회전 각도 계산 (플레이어를 향해)
  const playerPos = camera.position;
  // 대화 대상 선택: 활성 NPC 없으면 최근접 NPC
  if (!activeNpc) {
    let best = npcs[0]; let bestD = Infinity;
    for (const n of npcs) {
      const d = playerPos.distanceTo(n.position);
      if (d < bestD) { bestD = d; best = n; }
    }
    activeNpc = best;
  }
  const npcPos = activeNpc.position;
  const dx = playerPos.x - npcPos.x;
  const dz = playerPos.z - npcPos.z;
  dialogTargetRotation = Math.atan2(dx, dz);
  
  // console.log("목표 회전 각도:", dialogTargetRotation.toFixed(3));
}

function openDialog(text) {
  // 항상 상태 초기화(재시작 보장)
  isTyping = false; // 지연이 끝나면 true로 전환
  isLineHold = false;
  isLineGap = false;
  isDialogFadingOut = false;
  typingIndex = 0;
  typingStartTime = clock.getElapsedTime() * 1000; // ms 기준
  lastTypingTime = -typingSpeed; // 상대시간 기준 첫 글자 즉시
  isPaused = false;
  startDelayStartMs = typingStartTime; // 지연 시작 시각

  dialog.classList.remove("hidden");
  isDialogOpen = true;
  
  // 입력 파싱
  if (Array.isArray(text)) {
    dialogQueue = text.filter(t => typeof t === 'string');
  } else if (typeof text === 'string') {
    if (text.includes(',')) dialogQueue = text.split(',').map(s => s.trim()).filter(Boolean);
    else dialogQueue = [text];
  } else {
    dialogQueue = ["..."];
  }
  currentLineIndex = 0;
  dialogText.innerHTML = "";
  
  // 말풍선 표시 애니메이션 준비
  const bubble = dialog.querySelector('.bubble');
  if (bubble) {
    bubble.style.display = 'none';
    bubble.style.opacity = '0';
    bubble.style.transition = 'none';
    updateDialogPosition();
    setTimeout(() => {
      bubble.style.display = 'flex';
      requestAnimationFrame(() => {
        bubble.style.transition = 'opacity 0.3s ease-out, transform 0.3s ease-out';
        bubble.style.opacity = '1';
      });
    }, 10);
  }
  // console.log("대화 준비: 시작 지연", START_DELAY_MS, 'ms');
}

function closeDialog() {
  dialog.classList.add("hidden");
  isDialogOpen = false;
}

// 유틸: 대화 상태 리셋(강제 종료)
function resetDialog() {
  isTyping = false;
  isLineHold = false;
  isLineGap = false;
  isDialogFadingOut = false;
  typingIndex = 0;
  dialogQueue = [];
  const bubble = dialog.querySelector('.bubble');
  if (bubble) {
    bubble.style.transition = 'none';
    bubble.style.opacity = '0';
    bubble.style.display = 'none';
  }
  isDialogOpen = false;
}


// 공통 대사 설정(원하는 대사 배열로 수정)
const DIALOG_LINES = [
  "안녕하세요, 여르미님!!<br/>여르미의고농축코딱지에요!",
  "시작부터 이상한 네모가<br/>서 있어서 놀라셨죠? ㅋㅋㅋㅋ",
  "그 이유는 바로 …",
  "오늘이 여르미님 3주년이기<br/>때문이에요!!!!",
  "정말 진심으로 3주년<br/>너무너무 축하드려요!!!🎉🎉",
  "그림 퀴즈 때가 <br/>아직도 생생한데",
  "시간이 이렇게 흐르다니!!<br/>믿기지가 않아요!!!",
  "꼭 말씀드리고 싶었던<br/>말이 하나 있어욧!",
  "제가 힘들거나 흔들릴 때<br/>곁에서 열심히 달려주셔서<br/>너무 감사해요!! dd^-^",
  "그리고 한 가지 더..!!<br/>두구두구 .....",
  "절대 아프지 말기!!<br/>건강하기!!!!",
  "건강만 하시다면! 다른 건<br/>상관없어욧..!!",
  "마지막으로 다시 한 번<br/>3주년 되신 거 축하드리고!!",
  "앞으로도 오래오래 함께하며<br/>더 많은 추억이<br/> 쌓였으면 좋겠어요!!",
  "긴 대사 끝까지<br/>들어주셔서 너무 감사하고,<br/>고마워요",
  "💙여르미 사랑해!!💙"
];
interactBtn.addEventListener("click", () => {
  resetDialog();
  rotateNpc180();
  openDialog(DIALOG_LINES);
});

document.addEventListener("keydown", (e) => {
  if (e.code === "KeyE" && showInteract) {
    resetDialog();
    rotateNpc180();
    openDialog(DIALOG_LINES);
  }
});






// // interactBtn.addEventListener("click", () => {
// //   if (isDialogOpen) return;
// //   rotateNpc180();
// //   openDialog(["안녕하세요", "반갑습니다"]);
// // });

// // document.addEventListener("keydown", (e) => {
// //   if (e.code === "KeyE" && showInteract) {
// //     if (!isDialogOpen) {
// //       rotateNpc180();
// //       openDialog(["안녕하세요", "반갑습니다"]);
// //     }
// //   }
// // });

if (dialogClose) {
  dialogClose.addEventListener("click", closeDialog);
}

// 선택지 UI 참조
const choicesEl = document.getElementById('choices');
const choiceTalkBtn = document.getElementById('choiceTalk');
const choiceExitBtn = document.getElementById('choiceExit');

// '대화하기' 클릭 → 대화 시작
if (choiceTalkBtn) {
  choiceTalkBtn.addEventListener('click', () => {
    resetDialog();
    rotateNpc180();
    openDialog(DIALOG_LINES);
    choicesEl?.classList.add('hidden');
  });
}

function updateChoicesPosition() {
  if (!choicesEl) return;
  // NPC 하단 중앙에 배치 (사진처럼 패널 아래쪽 중앙)
  const cardHeight = (typeof npcHeight !== 'undefined' ? npcHeight : 2.0);

  // NPC 패널의 하단 쪽(약 15~20% 높이) 지점을 앵커로 사용합니다.
  // 최근접 NPC 기준으로 버튼 위치
  let anchor = npcs[0];
  let minD = Infinity;
  const cam = camera.position;
  for (const n of npcs) {
    const d = cam.distanceTo(n.position);
    if (d < minD) { minD = d; anchor = n; }
  }
  const anchorWorld = anchor.position.clone().add(new THREE.Vector3(0, cardHeight * 0.18, 0));
  const screenPos = anchorWorld.clone().project(camera);
  if (screenPos.z >= 1) { choicesEl.classList.add('hidden'); return; }

  const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
  const y = (-screenPos.y * 0.5 + 0.5) * window.innerHeight;

  if (choiceTalkBtn) {
    choiceTalkBtn.style.left = `${x}px`;
    choiceTalkBtn.style.top = `${y}px`;
    choiceTalkBtn.style.transform = 'translate(-50%, -50%)';
  }
}

function updateChoicesVisibility(distance) {
  if (!choicesEl) return;
  const shouldShow = distance < INTERACT_DISTANCE && !isDialogOpen;
  const btn = choiceTalkBtn;
  if (!btn) return;
  if (shouldShow) {
    // 처음 보일 때도 자연스럽게 페이드/슬라이드 인
    choicesEl.classList.remove('hidden');
    requestAnimationFrame(() => {
      btn.classList.add('is-visible');
    });
  } else {
    // 페이드 아웃 후 숨김
    btn.classList.remove('is-visible');
    // transition 시간보다 약간 길게 대기 후 hidden 처리
    setTimeout(() => {
      if (!btn.classList.contains('is-visible')) {
        choicesEl.classList.add('hidden');
      }
    }, 300);
  }
}

// 조준점 기반 선택지 hover/활성화
function updateReticleHover() {
  if (!choicesEl || choicesEl.classList.contains('hidden')) return null;
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 2;
  const nodes = [choiceTalkBtn];
  let active = null;
  nodes.forEach((btn) => {
    if (!btn || btn.offsetParent === null) return; // 표시되지 않으면 skip
    const rect = btn.getBoundingClientRect();
    const hit = centerX >= rect.left && centerX <= rect.right && centerY >= rect.top && centerY <= rect.bottom;
    if (hit) { btn.classList.add('hover'); active = btn; }
    else btn.classList.remove('hover');
  });
  return active;
}

// 키/마우스 활성화
document.addEventListener('keydown', (e) => {
  // 대화 시작은 Enter만 허용 (Space=점프, E 제거)
  if (e.code === 'Enter') {
    const active = updateReticleHover();
    if (active) { active.click(); return; }
    // 선택지가 없으면 E키 기본 동작으로 대화 시작
    if (!isDialogOpen) {
      resetDialog();
      rotateNpc180();
      openDialog(DIALOG_LINES);
    }
  }
});

// 마우스 클릭(좌클릭)로도 조준점 대상 실행
document.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return; // 좌클릭만
  const active = updateReticleHover();
  if (active) active.click();
});

// 포인터 디바이스(터치 포함) 대응
document.addEventListener('pointerdown', (e) => {
  if (e.button && e.button !== 0) return;
  const active = updateReticleHover();
  if (active) active.click();
});

// Resize
function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener("resize", onResize);

// Main loop
// function gameLoop() {
//   const delta = clock.getDelta();
//   updatePlayer(delta);
// // 단일 NPC 전역 로직으로 복원
//   updateInteraction(delta);
//   // 가장 가까운 NPC를 기준으로 대화하기 버튼 가시성/위치 업데이트
//   let nearest = npcs[0];
//   let nearestDist = Infinity;
//   const cam = camera.position;
//   for (const n of npcs) {
//     const d = cam.distanceTo(n.position);
//     if (d < nearestDist) { nearestDist = d; nearest = n; }
//   }
//   if (choicesEl && choiceTalkBtn) {
//     if (nearestDist < INTERACT_DISTANCE) {
//       choicesEl.classList.remove('hidden');
//       choiceTalkBtn.classList.add('is-visible');
//       showInteract = true;
//     } else {
//       choiceTalkBtn.classList.remove('is-visible');
//       setTimeout(() => { if (!choiceTalkBtn.classList.contains('is-visible')) choicesEl.classList.add('hidden'); }, 280);
//       showInteract = false;
//     }
//     // 위치는 기존 함수가 최근접 NPC 기준으로 계산
//     updateChoicesPosition();
//   }
//   updateReticleHover();
//   renderer.render(scene, camera);
//   requestAnimationFrame(gameLoop);
// }


function gameLoop() {
  const delta = clock.getDelta();
  updatePlayer(delta);
// 단일 NPC 전역 로직으로 복원
  updateInteraction(delta);
  
  // 꽃가루 효과 업데이트
  updateConfetti(delta);
  
  updateReticleHover();
  renderer.render(scene, camera);
  requestAnimationFrame(gameLoop);
}

console.log("게임 시작!");
alignNpcToSunAndPlacePlayer();
// spawnExtraNpcs(); // 다중 NPC 비활성화

// GitHub Pages에서 키보드 이벤트가 제대로 작동하도록 초기 포커스 설정
setTimeout(() => {
  ensureFocus();
  console.log("포커스 설정 완료");
}, 1000);
gameLoop();






























// import * as THREE from "three";
// import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";
// import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
// import { EXRLoader } from "three/addons/loaders/EXRLoader.js";

// console.log("스크립트 로드됨");

// const scene = new THREE.Scene();
// scene.background = new THREE.Color(0xffffff); // 초기값, 이후 하늘 적용 시 대체됨

// const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 5000);
// camera.position.set(0, 1.6, 5);

// const renderer = new THREE.WebGLRenderer({ antialias: true });
// renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
// renderer.setSize(window.innerWidth, window.innerHeight);
// renderer.shadowMap.enabled = true;
// renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// document.body.appendChild(renderer.domElement);

// // Lights
// const hemi = new THREE.HemisphereLight(0xbfd9ff, 0x3a3a47, 0.9); // 하늘/지면색 톤 조정
// scene.add(hemi);
// const dir = new THREE.DirectionalLight(0xffffff, 1);
// dir.position.set(5, 10, 2);
// dir.castShadow = true;
// dir.shadow.mapSize.width = 2048;
// dir.shadow.mapSize.height = 2048;
// dir.shadow.camera.near = 0.5;
// dir.shadow.camera.far = 100;
// dir.shadow.camera.top = 30;
// dir.shadow.camera.bottom = -30;
// dir.shadow.camera.left = -30;
// dir.shadow.camera.right = 30;
// scene.add(dir);

// // Ground
// const GROUND_SIZE_X = 4000; // 넓은 평면으로 가장자리 라인 방지
// const GROUND_SIZE_Z = 4000;
// const groundGeo = new THREE.PlaneGeometry(GROUND_SIZE_X, GROUND_SIZE_Z, 1, 1);
// // aoMap 사용을 위해 uv2 복제
// if (groundGeo.attributes.uv) {
//   groundGeo.setAttribute('uv2', new THREE.BufferAttribute(groundGeo.attributes.uv.array, 2));
// }
// const groundMat = new THREE.MeshStandardMaterial({ color: 0x2b334a, roughness: 1, metalness: 0 });
// const ground = new THREE.Mesh(groundGeo, groundMat);
// ground.rotation.x = -Math.PI / 2;
// ground.receiveShadow = true;
// scene.add(ground);
// // 잔디 텍스처 적용 시도(로컬 → 폴백 순서)
// applyGrassTextureToGround();

// // 하늘 배경 적용(로컬 sky.*가 있으면 사용, 없으면 그라데이션 스카이돔)
// applySkyBackground();

// // NPC: 얇은 종이 이미지 카드
// const npcWidth = 2.0;
// const npcHeight = 2.0;
// const npcDepth = 0.02;

// const texLoader = new THREE.TextureLoader();
// const placeholderTex = makePaperTexture();
// placeholderTex.colorSpace = THREE.SRGBColorSpace;

// const frontMat = new THREE.MeshStandardMaterial({
//   map: placeholderTex,
//   transparent: true,
//   side: THREE.FrontSide
// });
// const backMat = new THREE.MeshStandardMaterial({ color: 0xf5f2e8, side: THREE.FrontSide });
// const sideMat = new THREE.MeshStandardMaterial({ color: 0xf0ede3 });

// // BoxMaterial 순서: +x, -x, +y, -y, +z(앞), -z(뒤)
// const npcGeo = new THREE.BoxGeometry(npcWidth, npcHeight, npcDepth);
// let npc = new THREE.Mesh(npcGeo, [sideMat, sideMat, sideMat, sideMat, frontMat, backMat]);
// npc.position.set(0, npcHeight / 2, -5);
// npc.castShadow = true;
// scene.add(npc);
// // 다중 NPC 및 컨트롤러 등록
// const npcs = [];
// // 컨트롤러 관련(복구 단계에서는 사용하지 않음)
// const controllers = [];

// npcs.push(npc);
// npc.dialogLines = [
//   "안녕하세요. 오늘 날씨가 참 좋네요.",
//   "잠깐 산책이라도 하실래요?",
//   "카페에서 차 한 잔 하며 이야기 나눠도 좋아요."
// ];
// /* class NpcController {
//   constructor(mesh, lines) {
//     this.mesh = mesh;
//     this.lines = Array.isArray(lines) && lines.length ? lines : [
//       "안녕하세요. 오늘 날씨가 참 좋네요.",
//       "잠깐 산책이라도 하실래요?",
//       "카페에서 차 한 잔 하며 이야기 나눠도 좋아요."
//     ];
//     const container = document.getElementById('dialog');
//     this.bubble = document.createElement('div');
//     this.bubble.className = 'bubble';
//     this.text = document.createElement('div');
//     this.text.className = 'text';
//     this.bubble.appendChild(this.text);
//     container.appendChild(this.bubble);
//     this.bubble.style.display = 'none';
//     this.bubble.style.opacity = '0';
//     this.bubbleScale = 1.0;
//     // state
//     this.rotating = false;
//     this.rotateStartTime = 0;
//     this.rotateTarget = 0;
//     this.isDialogOpen = false;
//     this.currentLineIndex = 0;
//     this.isTyping = false;
//     this.typingIndex = 0;
//     this.typingSpeed = 130;
//     this.typingStartTime = 0;
//     this.lastTypingTime = 0;
//     this.isPaused = false;
//     this.pauseStartTime = 0;
//     this.startDelayStartMs = 0;
//     this.isLineHold = false;
//     this.isLineGap = false;
//     this.linePhaseStartMs = 0;
//     this.isDialogFadingOut = false;
//     this.isConversationEnding = false;
//     this.isPreviewing = false;
//     this.previewSwitchDueMs = 0;
//   }
//   start() {
//     const container = document.getElementById('dialog');
//     container.classList.remove('hidden');
//     const cam = camera.position;
//     const dx = cam.x - this.mesh.position.x;
//     const dz = cam.z - this.mesh.position.z;
//     this.rotateTarget = Math.atan2(dx, dz);
//     this.rotating = true;
//     this.rotateStartTime = clock.getElapsedTime();
//     this.isDialogOpen = true;
//     this.currentLineIndex = 0;
//     this.isTyping = false;
//     this.typingIndex = 0;
//     this.typingStartTime = clock.getElapsedTime() * 1000;
//     this.lastTypingTime = -this.typingSpeed;
//     this.isPaused = false;
//     this.startDelayStartMs = this.typingStartTime;
//     this.isLineHold = false;
//     this.isLineGap = false;
//     this.isDialogFadingOut = false;
//     this.isConversationEnding = false;
//     this.isPreviewing = false;
//     this.text.textContent = '';
//     this.bubble.style.display = 'flex';
//     requestAnimationFrame(() => { this.bubble.style.opacity = '1'; });
//   }
//   update(delta) {
//     const cam = camera.position;
//     const distance = cam.distanceTo(this.mesh.position);
//     // rotate idle
//     if (!this.rotating && !this.isDialogOpen && distance < AUTO_FACE_DISTANCE) {
//       const dx = cam.x - this.mesh.position.x;
//       const dz = cam.z - this.mesh.position.z;
//       const targetYaw = Math.atan2(dx, dz);
//       let dy = targetYaw - this.mesh.rotation.y;
//       while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
//       const turnSpeed = 2.5; this.mesh.rotation.y += Math.max(Math.min(dy, turnSpeed * delta), -turnSpeed * delta);
//     }
//     if (this.rotating) {
//       const elapsed = clock.getElapsedTime() - this.rotateStartTime;
//       if (elapsed > 0.2) {
//         const progress = Math.min((elapsed - 0.2) / 0.8, 1);
//         const easeOut = 1 - Math.pow(1 - progress, 3);
//         let dy = this.rotateTarget - this.mesh.rotation.y;
//         while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
//         this.mesh.rotation.y += dy * easeOut * 0.8;
//         if (progress >= 1) this.rotating = false;
//       }
//     }
//     // bubble pos/scale
//     this.updateBubblePosition();
//     if (!this.isDialogOpen) return;
//     const now = clock.getElapsedTime() * 1000;
//     const elapsed = now - this.typingStartTime;
//     const fullText = this.lines[this.currentLineIndex] ?? '';
//     if (now - this.startDelayStartMs < START_DELAY_MS) { this.isPreviewing = true; this.text.textContent = PREVIEW_TEXT; return; }
//     if (!this.isTyping && !this.isLineHold && !this.isLineGap && this.currentLineIndex < this.lines.length) {
//       if (!this.isConversationEnding) { this.isTyping = true; this.lastTypingTime = (now - this.typingStartTime) - this.typingSpeed; }
//     }
//     // preview
//     if (PREVIEW_DOTS) {
//       let want = this.isPreviewing;
//       if (!this.isPreviewing && distance > BUBBLE_HIDE_DISTANCE + PREVIEW_HYSTERESIS) want = true;
//       else if (this.isPreviewing && distance < BUBBLE_HIDE_DISTANCE - PREVIEW_HYSTERESIS) want = false;
//       if (want !== this.isPreviewing) { if (!this.previewSwitchDueMs) this.previewSwitchDueMs = now + PREVIEW_STABLE_MS; if (now >= this.previewSwitchDueMs) { this.isPreviewing = want; this.previewSwitchDueMs = 0; } } else { this.previewSwitchDueMs = 0; }
//       if (this.isPreviewing) this.text.textContent = PREVIEW_TEXT;
//     }
//     // typing
//     if (this.isTyping) {
//       if (this.typingIndex < fullText.length) {
//         const ch = fullText[this.typingIndex];
//         if (ch === ' ') {
//           if (!this.isPaused) { this.isPaused = true; this.pauseStartTime = elapsed; }
//           if (elapsed - this.pauseStartTime >= 600) { this.typingIndex++; this.isPaused = false; this.lastTypingTime = elapsed; }
//         } else {
//           if (!this.isPaused) { const since = elapsed - this.lastTypingTime; if (since >= this.typingSpeed) { this.typingIndex++; this.lastTypingTime = elapsed; } }
//         }
//         let display = ''; for (let i = 0; i < this.typingIndex; i++) display += fullText[i];
//         if (!this.isPreviewing) this.text.textContent = display;
//       }
//       if (this.typingIndex >= fullText.length) { if (!this.isLineHold && !this.isLineGap) { this.isLineHold = true; this.linePhaseStartMs = now; } this.isTyping = false; }
//     } else {
//       if (this.isLineHold && now - this.linePhaseStartMs >= LINE_HOLD_MS) { this.isLineHold = false; this.isLineGap = true; this.linePhaseStartMs = now; this.text.textContent = ''; }
//       if (this.isLineGap && now - this.linePhaseStartMs >= LINE_GAP_MS) {
//         this.isLineGap = false; this.typingIndex = 0; const eNow = now - this.typingStartTime; this.lastTypingTime = eNow - this.typingSpeed;
//         if ((this.currentLineIndex + 1) < this.lines.length) { this.currentLineIndex++; this.isTyping = true; }
//         else { if (!this.isDialogFadingOut) { this.isDialogFadingOut = true; this.isConversationEnding = true; this.currentLineIndex = this.lines.length; this.bubble.style.transition = `opacity ${DIALOG_FADE_MS}ms ease-out, transform .3s ease-out`; this.bubble.style.opacity = '0'; setTimeout(() => { this.bubble.style.display = 'none'; this.isDialogOpen = false; this.isDialogFadingOut = false; this.isTyping = false; this.isLineHold = false; this.isLineGap = false; this.isPaused = false; this.isPreviewing = false; this.typingIndex = 0; this.typingStartTime = 0; this.startDelayStartMs = 0; this.isConversationEnding = false; this.mesh.scale.set(1,1,1); }, DIALOG_FADE_MS + 20); } this.mesh.scale.set(1,1,1); }
//       }
//     }
//     // mouth
//     if (!this.isPreviewing && (this.isTyping || this.isPaused)) {
//       const elapsedMs = now - this.typingStartTime;
//       const mouthText = this.lines[this.currentLineIndex] ?? '';
//       if (this.isTyping && !this.isPaused) {
//         const since = elapsedMs - this.lastTypingTime; const prog = since / this.typingSpeed; const cur = mouthText[this.typingIndex - 1]; const isText = cur && cur !== ' ' && cur !== '.' && cur !== ',' && cur !== '?' && cur !== '!'; if (isText && prog >= 0 && prog <= 0.5) { const scale = 1.0 + 0.1 * Math.sin(prog * Math.PI / 0.5); this.mesh.scale.set(scale, scale, scale); } else { this.mesh.scale.set(1,1,1); }
//       } else if (this.isPaused) {
//         const p = (elapsedMs - this.pauseStartTime) / 600; if (p >= 0 && p <= 0.3) { const s = 1.0 + 0.08 * Math.sin(p * Math.PI / 0.3); this.mesh.scale.set(s, s, s); } else { this.mesh.scale.set(1,1,1); }
//       }
//     } else {
//       this.mesh.scale.set(1,1,1);
//     }
//   }
//   updateBubblePosition() {
//     const npcPos = this.mesh.position.clone();
//     const cardHeight = (typeof npcHeight !== 'undefined' ? npcHeight : 2.0);
//     const headWorld = new THREE.Vector3(npcPos.x, npcPos.y + cardHeight + BUBBLE_WORLD_OFFSET, npcPos.z);
//     const screenPos = headWorld.clone().project(camera);
//     if (screenPos.z >= 1) { this.bubble.style.display = 'none'; return; }
//     const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
//     const yBottom = (-screenPos.y * 0.5 + 0.5) * window.innerHeight;
//     let scale = 1.0;
//     if (BUBBLE_SCALE_WITH_DISTANCE) {
//       const dist = camera.position.distanceTo(this.mesh.position);
//       const targetScale = THREE.MathUtils.clamp(BUBBLE_BASE_DIST / dist, BUBBLE_MIN_SCALE, BUBBLE_MAX_SCALE);
//       const isGettingCloser = targetScale > this.bubbleScale;
//       const lerpAlpha = isGettingCloser ? 0.35 : 0.12;
//       this.bubbleScale = THREE.MathUtils.lerp(this.bubbleScale, targetScale, lerpAlpha);
//       scale = this.bubbleScale;
//     }
//     const effectiveOffsetPx = BUBBLE_BOTTOM_OFFSET_PX * Math.max(scale, 0.6);
//     let yBottomWithOffset = yBottom - effectiveOffsetPx;
//     const distForClamp = camera.position.distanceTo(this.mesh.position);
//     const t2 = THREE.MathUtils.clamp((distForClamp - BUBBLE_BOTTOM_LIMIT_NEAR_DIST) / (BUBBLE_BOTTOM_LIMIT_FAR_DIST - BUBBLE_BOTTOM_LIMIT_NEAR_DIST), 0, 1);
//     const maxDownPx = THREE.MathUtils.lerp(BUBBLE_MAX_DOWN_FROM_HEAD_NEAR_PX, BUBBLE_MAX_DOWN_FROM_HEAD_FAR_PX, t2);
//     const maxBottomFromHead = yBottom + maxDownPx;
//     yBottomWithOffset = Math.min(yBottomWithOffset, maxBottomFromHead);
//     const t = THREE.MathUtils.clamp((distForClamp - BUBBLE_BOTTOM_LIMIT_NEAR_DIST) / (BUBBLE_BOTTOM_LIMIT_FAR_DIST - BUBBLE_BOTTOM_LIMIT_NEAR_DIST), 0, 1);
//     const bottomRatio = THREE.MathUtils.lerp(BUBBLE_BOTTOM_LIMIT_NEAR_RATIO, BUBBLE_BOTTOM_LIMIT_FAR_RATIO, t);
//     const maxBottomPx = window.innerHeight * bottomRatio;
//     const clampedBottom = Math.min(yBottomWithOffset, maxBottomPx);
//     this.bubble.style.left = `${x}px`;
//     this.bubble.style.top = `${clampedBottom}px`;
//     this.bubble.style.transform = `translate(-50%, -100%) scale(${scale})`;
//   }
// } */
// // 기본 NPC 컨트롤러 생성(기본 1명)
// // const baseController = new NpcController(npc, npc.dialogLines);
// // controllers.push(baseController);

// // 개별 NPC 업데이트(회전/타이핑/프리뷰/사라짐/입모션)
// function updateNpc(targetNpc, s, delta) {
//   const playerPos = camera.position;
//   const distance = playerPos.distanceTo(targetNpc.position);

//   // 자동 회전(대화 중이 아닐 때 가까우면 살짝 바라보기)
//   if (!s.rotating && !s.isDialogOpen && distance < AUTO_FACE_DISTANCE) {
//     const dx = playerPos.x - targetNpc.position.x;
//     const dz = playerPos.z - targetNpc.position.z;
//     const targetYaw = Math.atan2(dx, dz);
//     let deltaYaw = targetYaw - targetNpc.rotation.y;
//     while (deltaYaw > Math.PI) deltaYaw -= 2 * Math.PI;
//     while (deltaYaw < -Math.PI) deltaYaw += 2 * Math.PI;
//     const turnSpeed = 2.5;
//     targetNpc.rotation.y += Math.max(Math.min(deltaYaw, turnSpeed * delta), -turnSpeed * delta);
//   }

//   // 대화 시작 시 회전 애니메이션
//   if (s.rotating) {
//     const elapsed = clock.getElapsedTime() - s.rotateStartTime;
//     if (elapsed > 0.2) {
//       const progress = Math.min((elapsed - 0.2) / 0.8, 1);
//       const easeOut = 1 - Math.pow(1 - progress, 3);
//       let deltaYaw = s.rotateTarget - targetNpc.rotation.y;
//       while (deltaYaw > Math.PI) deltaYaw -= 2 * Math.PI;
//       while (deltaYaw < -Math.PI) deltaYaw += 2 * Math.PI;
//       targetNpc.rotation.y += deltaYaw * easeOut * 0.8;
//       if (progress >= 1) s.rotating = false;
//     }
//   }

//   // 말풍선 위치 갱신
//   updateNpcBubblePosition(targetNpc, s);

//   // 대화가 열려있지 않으면 종료
//   if (!s.isDialogOpen) return;

//   const now = clock.getElapsedTime() * 1000;
//   const elapsedMs = now - s.typingStartTime;
//   const fullText = s.lines[s.currentLineIndex] ?? '';

//   // 시작 지연 → 프리뷰
//   if (now - s.startDelayStartMs < START_DELAY_MS) {
//     s.isPreviewing = true;
//     s.text.textContent = PREVIEW_TEXT;
//     return;
//   }

//   // 타이핑 시작
//   if (!s.isTyping && !s.isLineHold && !s.isLineGap && s.currentLineIndex < s.lines.length) {
//     if (!s.isConversationEnding) {
//       s.isTyping = true;
//       s.lastTypingTime = (now - s.typingStartTime) - s.typingSpeed;
//     }
//   }

//   // 거리 프리뷰
//   if (PREVIEW_DOTS) {
//     let wantPreview = s.isPreviewing;
//     if (!s.isPreviewing && distance > BUBBLE_HIDE_DISTANCE + PREVIEW_HYSTERESIS) wantPreview = true;
//     else if (s.isPreviewing && distance < BUBBLE_HIDE_DISTANCE - PREVIEW_HYSTERESIS) wantPreview = false;
//     if (wantPreview !== s.isPreviewing) {
//       if (s.previewSwitchDueMs === 0) s.previewSwitchDueMs = now + PREVIEW_STABLE_MS;
//       if (now >= s.previewSwitchDueMs) { s.isPreviewing = wantPreview; s.previewSwitchDueMs = 0; }
//     } else s.previewSwitchDueMs = 0;
//     if (s.isPreviewing) s.text.textContent = PREVIEW_TEXT;
//   }

//   // 타이핑/라인 전환
//   if (s.isTyping) {
//     if (s.typingIndex < fullText.length) {
//       const currentChar = fullText[s.typingIndex];
//       if (currentChar === ' ') {
//         if (!s.isPaused) { s.isPaused = true; s.pauseStartTime = elapsedMs; }
//         if (elapsedMs - s.pauseStartTime >= 600) { s.typingIndex++; s.isPaused = false; s.lastTypingTime = elapsedMs; }
//       } else {
//         if (!s.isPaused) {
//           const sinceLast = elapsedMs - s.lastTypingTime;
//           if (sinceLast >= s.typingSpeed) { s.typingIndex++; s.lastTypingTime = elapsedMs; }
//         }
//       }
//       let display = '';
//       for (let i = 0; i < s.typingIndex; i++) display += fullText[i];
//       if (!s.isPreviewing) s.text.textContent = display;
//     }
//     if (s.typingIndex >= fullText.length) { if (!s.isLineHold && !s.isLineGap) { s.isLineHold = true; s.linePhaseStartMs = now; } s.isTyping = false; }
//   } else {
//     if (s.isLineHold && now - s.linePhaseStartMs >= LINE_HOLD_MS) { s.isLineHold = false; s.isLineGap = true; s.linePhaseStartMs = now; s.text.textContent = ''; }
//     if (s.isLineGap && now - s.linePhaseStartMs >= LINE_GAP_MS) {
//       s.isLineGap = false; s.typingIndex = 0; const eNow = now - s.typingStartTime; s.lastTypingTime = eNow - s.typingSpeed;
//       if ((s.currentLineIndex + 1) < s.lines.length) { s.currentLineIndex++; s.isTyping = true; }
//       else {
//         if (!s.isDialogFadingOut) {
//           s.isDialogFadingOut = true; s.isConversationEnding = true; s.currentLineIndex = s.lines.length;
//           s.bubble.style.transition = `opacity ${DIALOG_FADE_MS}ms ease-out, transform .3s ease-out`;
//           s.bubble.style.opacity = '0';
//           setTimeout(() => {
//             s.bubble.style.display = 'none'; s.isDialogOpen = false; s.isDialogFadingOut = false;
//             s.isTyping = false; s.isLineHold = false; s.isLineGap = false; s.isPaused = false; s.isPreviewing = false;
//             s.typingIndex = 0; s.typingStartTime = 0; s.startDelayStartMs = 0; s.isConversationEnding = false;
//             targetNpc.scale.set(1,1,1);
//           }, DIALOG_FADE_MS + 20);
//         }
//         targetNpc.scale.set(1,1,1);
//       }
//     }
//   }

//   // 입 모션
//   if (!s.isPreviewing && (s.isTyping || s.isPaused)) {
//     const timeSinceLast = elapsedMs - s.lastTypingTime;
//     if (s.isTyping && !s.isPaused) {
//       const charProgress = timeSinceLast / s.typingSpeed;
//       const curCh = (s.lines[s.currentLineIndex] ?? '')[s.typingIndex - 1];
//       const isText = curCh && curCh !== ' ' && curCh !== '.' && curCh !== ',' && curCh !== '?' && curCh !== '!';
//       if (isText && charProgress >= 0 && charProgress <= 0.5) {
//         const scale = 1.0 + 0.1 * Math.sin(charProgress * Math.PI / 0.5);
//         targetNpc.scale.set(scale, scale, scale);
//       } else {
//         targetNpc.scale.set(1,1,1);
//       }
//     } else if (s.isPaused) {
//       const pauseProgress = (elapsedMs - s.pauseStartTime) / 600;
//       if (pauseProgress >= 0 && pauseProgress <= 0.3) {
//         const scale = 1.0 + 0.08 * Math.sin(pauseProgress * Math.PI / 0.3);
//         targetNpc.scale.set(scale, scale, scale);
//       } else {
//         targetNpc.scale.set(1,1,1);
//       }
//     }
//   } else {
//     targetNpc.scale.set(1,1,1);
//   }
// }

// // 플레이어 시작 거리(요청: 조금 더 멀리)
// const PLAYER_START_DIST = 90;

// // NPC가 태양 방향(주광)으로 바라보도록 정렬하고, 그 방향 선상에 플레이어 시작점 배치
// function alignNpcToSunAndPlacePlayer() {
//   // 태양의 위치 벡터(조명 위치 기준) → 하늘 방향
//   const sunVec = dir.position.clone().normalize();
//   // NPC가 태양을 바라보도록 yaw 설정
//   const sunYaw = Math.atan2(sunVec.x, sunVec.z);
//   // NPC가 태양(플레이어) 쪽을 바라보도록 회전
//   npc.rotation.y = sunYaw;

//   // NPC 위치에서 태양 반대 방향으로 일정 거리 떨어진 곳에 플레이어 시작
//   const startOffset = sunVec.clone().multiplyScalar(PLAYER_START_DIST);
//   const startPos = npc.position.clone().sub(startOffset);
//   camera.position.set(startPos.x, playerHeight, startPos.z);
//   camera.lookAt(npc.position);
// }

// // 추가 NPC 스폰(요청: 빨주노초파남보 등 단색 패널)
// function spawnExtraNpcs() {
//   const colors = [
//     0xff3b30, // 빨강
//     // 2명만 테스트(빨강만 추가)
//   ];
//   const colorLines = [
//     ["빨강 NPC입니다.", "열정이 넘치죠!"]
//   ];
//   const radius = 18;
//   const baseY = npcHeight / 2;
//   colors.forEach((col, idx) => {
//     // 개별 머티리얼(앞/뒤 색, 옆면은 연한 회색)
//     const front = new THREE.MeshStandardMaterial({ color: col, side: THREE.FrontSide });
//     const back  = new THREE.MeshStandardMaterial({ color: col, side: THREE.FrontSide });
//     const side  = new THREE.MeshStandardMaterial({ color: 0xf0ede3 });
//     const m = [side, side, side, side, front, back];
//     const card = new THREE.Mesh(npcGeo, m);
//     const ang = (idx / colors.length) * Math.PI * 2;
//     card.position.set(Math.cos(ang) * radius, baseY, Math.sin(ang) * radius - 5);
//     card.castShadow = true;
//     // 원의 중심을 대략 (0, 0, -5) 근방에 두어 기본 NPC 주변에 배치
//     card.rotation.y = -ang + Math.PI; // 원의 중심을 바라보도록
//     scene.add(card);
//     npcs.push(card);
//     // 개별 대사 설정
//     card.dialogLines = colorLines[idx % colorLines.length];
//     const ctrl = new NpcController(card, card.dialogLines);
//     controllers.push(ctrl);
//   });
// }

// // src 폴더 내 이미지 자동 적용 (존재하는 첫 번째 파일 사용)
// loadFirstExistingTexture([
//   './src/npc.png.png',
//   './src/npc.png',
//   './src/npc.jpg',
//   './src/npc.jpeg',
//   './src/npc.webp'
// ]).then((res) => {
//   if (res) {
//     const { tex, path } = res;
//     tex.colorSpace = THREE.SRGBColorSpace;
//     frontMat.map = tex;
//     frontMat.needsUpdate = true;
//     console.log('NPC 텍스처 적용됨:', path);
//   } else {
//     console.warn('src 폴더에 npc 이미지가 없어 플레이스홀더 사용');
//   }
// });

// function makePaperTexture() {
//   const w = 256, h = 384;
//   const canvas = document.createElement('canvas');
//   canvas.width = w; canvas.height = h;
//   const ctx = canvas.getContext('2d');

//   // 바탕색
//   ctx.fillStyle = '#f7f4ea';
//   ctx.fillRect(0, 0, w, h);

//   // 은은한 세로 그라데이션
//   const grad = ctx.createLinearGradient(0, 0, 0, h);
//   grad.addColorStop(0, 'rgba(0,0,0,0.035)');
//   grad.addColorStop(1, 'rgba(255,255,255,0.0)');
//   ctx.fillStyle = grad;
//   ctx.fillRect(0, 0, w, h);

//   // 가장자리 질감 약간 추가
//   ctx.strokeStyle = 'rgba(0,0,0,0.06)';
//   ctx.lineWidth = 2;
//   ctx.strokeRect(1, 1, w - 2, h - 2);

//   return new THREE.CanvasTexture(canvas);
// }

// async function loadFirstExistingTexture(paths) {
//   for (const p of paths) {
//     try {
//       const tex = await new Promise((resolve, reject) => {
//         texLoader.load(p, resolve, undefined, reject);
//       });
//       return { tex, path: p };
//     } catch (_) {
//       // 다음 후보로 진행
//     }
//   }
//   return null;
// }

// // 잔디 텍스처 자동 적용
// async function applyGrassTextureToGround() {
//   // 선택: 색상 텍스처만 사용하고 PBR 보조맵(normal/roughness/ao/height)은 시도하지 않기
//   // 로그 404를 줄이고 간단한 잔디를 원할 때 false로 둡니다
//   const LOAD_OPTIONAL_PBR_MAPS = false;
//   // 후보 이름/확장자 목록(일반 PBR 명명 규칙 포함)
//   // 확장자 탐색 우선순위: 현재 프로젝트는 png가 많으므로 png를 먼저 시도해 404를 줄임
//   const exts = ['png','jpg','jpeg','webp'];
//   const make = (baseNames) => baseNames.flatMap(n => exts.map(e => `./src/textures/${n}.${e}`));

//   // 컬러 텍스처: 사용자 로컬(ambientCG Grass 008) → 폴백(원격)
//   const baseColorPaths = [
//     './src/textures/Grass008_2K-PNG_Color.png',
//     './src/textures/Grass008_1K-PNG_Color.png',
//     './src/textures/Grass008_2K-JPG_Color.jpg',
//     './src/textures/Grass008_1K-JPG_Color.jpg',
//     './src/textures/grass.png',
//     'https://threejs.org/examples/textures/terrain/grasslight-big.jpg'
//   ];
//   const normalPaths    = make([
//     'Grass01_1K_Normal','Grass01_2K_Normal','Grass01_Normal',
//     'Normal','normal','NormalGL','normalGL','NormalDX','normalDX',
//     'grass_normal','grass_norm'
//   ]);
//   const roughPaths     = make([
//     'Grass01_1K_Roughness','Grass01_2K_Roughness','Grass01_Roughness',
//     'Roughness','roughness','grass_roughness','grass_rough'
//   ]);
//   const aoPaths        = make([
//     'Grass01_1K_AO','Grass01_2K_AO','Grass01_AO',
//     'AO','ao','ambient_occlusion','ambientOcclusion','grass_ao'
//   ]);
//   const heightPaths    = make([
//     // 가장 일반적인 이름부터 시도
//     'Grass01_1K_Height','Grass01_2K_Height','Grass01_Height',
//     'grass_height','height','Height',
//     // displacement 계열은 프로젝트에 없을 수 있으니 후순위로 두어 404를 줄임
//     'displacement','Displacement'
//   ]);

//   const loadOne = async (paths) => {
//     for (const p of paths) {
//       try {
//         const t = await new Promise((resolve, reject) => texLoader.load(p, resolve, undefined, reject));
//         if (t) return t;
//       } catch (_) {}
//     }
//     return null;
//   };

//   // 기본 컬러(또는 단일 이미지) 우선 시도
//   const colorTex = await loadOne(baseColorPaths);
//   // ambientCG Grass 008 명칭 우선 추가
//   const normalCandidates = [
//     './src/textures/Grass008_2K-PNG_NormalDX.png',
//     './src/textures/Grass008_2K-PNG_NormalGL.png',
//     './src/textures/Grass008_1K-PNG_NormalDX.png',
//     './src/textures/Grass008_1K-PNG_NormalGL.png'
//   ];
//   const roughCandidates = [
//     './src/textures/Grass008_2K-PNG_Roughness.png',
//     './src/textures/Grass008_1K-PNG_Roughness.png'
//   ];
//   const aoCandidates = [
//     './src/textures/Grass008_2K-PNG_AmbientOcclusion.png',
//     './src/textures/Grass008_1K-PNG_AmbientOcclusion.png'
//   ];
//   const heightCandidates = [
//     './src/textures/Grass008_2K-PNG_Displacement.png',
//     './src/textures/Grass008_1K-PNG_Displacement.png'
//   ];

//   const normalTex = LOAD_OPTIONAL_PBR_MAPS ? (await loadOne(normalCandidates) || await loadOne(normalPaths)) : null;
//   const roughTex  = LOAD_OPTIONAL_PBR_MAPS ? (await loadOne(roughCandidates)  || await loadOne(roughPaths))  : null;
//   const aoTex     = LOAD_OPTIONAL_PBR_MAPS ? (await loadOne(aoCandidates)     || await loadOne(aoPaths))     : null;
//   const heightTex = LOAD_OPTIONAL_PBR_MAPS ? (await loadOne(heightCandidates) || await loadOne(heightPaths)) : null; // bump용 보조

//   if (!colorTex) {
//     console.warn('잔디 텍스처를 찾지 못해 기본 색상을 유지합니다.');
//     return;
//   }

//   // 공통 타일 반복 설정
//   const repeatX = GROUND_SIZE_X / 6;
//   const repeatZ = GROUND_SIZE_Z / 6;

//   const setRepeat = (t, isColor = false) => {
//     if (!t) return;
//     t.wrapS = t.wrapT = THREE.RepeatWrapping;
//     t.repeat.set(repeatX, repeatZ);
//     if (isColor) t.colorSpace = THREE.SRGBColorSpace;
//   };

//   setRepeat(colorTex, true);
//   setRepeat(normalTex);
//   setRepeat(roughTex);
//   setRepeat(aoTex);
//   setRepeat(heightTex);

//   ground.material = new THREE.MeshStandardMaterial({
//     map: colorTex,
//     normalMap: normalTex || null,
//     roughnessMap: roughTex || null,
//     aoMap: aoTex || null,
//     bumpMap: heightTex || null,
//     bumpScale: heightTex ? 0.05 : 0,
//     roughness: 1,
//     metalness: 0
//   });
//   ground.material.needsUpdate = true;
//   console.log('잔디 텍스처 적용 완료 (PBR 맵 포함 가능)');
// }

// // 하늘 배경: 로컬 이미지가 있으면 큐브맵/Equirect 사용, 없으면 그라데이션 스카이돔
// async function applySkyBackground() {
//   // 1) HDRI(.hdr/.exr) 우선: 있으면 환경/배경 모두 적용
//   const pmrem = new THREE.PMREMGenerator(renderer);
//   const tryLoadHDR = async (path) => new Promise((resolve) => {
//     new RGBELoader().load(path, (hdrTex) => {
//       const env = pmrem.fromEquirectangular(hdrTex).texture;
//       hdrTex.dispose();
//       resolve(env);
//     }, undefined, () => resolve(null));
//   });
//   const tryLoadEXR = async (path) => new Promise((resolve) => {
//     new EXRLoader().load(path, (exrTex) => {
//       const env = pmrem.fromEquirectangular(exrTex).texture;
//       exrTex.dispose();
//       resolve(env);
//     }, undefined, () => resolve(null));
//   });

//   let envMap = null;
//   envMap = await tryLoadHDR('./src/textures/sky.hdr');
//   if (!envMap) envMap = await tryLoadEXR('./src/textures/sky.exr');
//   if (!envMap) envMap = await tryLoadEXR('./src/textures/sky1.exr');
//   if (!envMap) envMap = await tryLoadEXR('./src/textures/sky2.exr');
//   if (envMap) {
//     scene.environment = envMap;
//     scene.background = envMap; // 배경도 동일하게
//     return;
//   }

//   // 2) equirect 이미지(jpg/png)로 배경만 적용
//   const eqCandidates = ['./src/textures/sky.jpg', './src/textures/sky.png'];
//   const loadImageTexture = (url) => new Promise((resolve, reject) => {
//     texLoader.load(url, resolve, undefined, reject);
//   });
//   for (const p of eqCandidates) {
//     try {
//       const tex = await loadImageTexture(p);
//       if (tex) {
//         tex.mapping = THREE.EquirectangularReflectionMapping;
//         tex.colorSpace = THREE.SRGBColorSpace;
//         scene.background = tex;
//         return;
//       }
//     } catch (_) {}
//   }

//   // 2) 로컬에 없으면 그라데이션 스카이돔 생성
//   const skyGeo = new THREE.SphereGeometry(3000, 48, 32);
//   // 뒷면을 보이게 하고, 단순 그라데이션 텍스처 사용
//   const skyCanvas = document.createElement('canvas');
//   skyCanvas.width = 2; skyCanvas.height = 2;
//   const sctx = skyCanvas.getContext('2d');
//   const grad = sctx.createLinearGradient(0, 0, 0, 2);
//   grad.addColorStop(0, '#a7c7ff'); // 위쪽 밝은 하늘
//   grad.addColorStop(1, '#e7f0ff'); // 수평선 근처
//   sctx.fillStyle = grad; sctx.fillRect(0, 0, 2, 2);
//   const skyTex = new THREE.CanvasTexture(skyCanvas);
//   const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide });
//   const skyMesh = new THREE.Mesh(skyGeo, skyMat);
//   skyMesh.renderOrder = -1;
//   scene.add(skyMesh);
// }

// // UI elements
// const interactBtn = document.getElementById("interactBtn");
// const dialog = document.getElementById("dialog");
// const dialogText = document.getElementById("dialogText");
// const dialogClose = document.getElementById("dialogClose");
// // 닫기 버튼 숨김 및 안전 가드
// if (dialogClose) {
//   dialogClose.style.display = "none";
// }
// let showInteract = false;
// let isDialogOpen = false;

// function setInteractVisible(visible) {
//   if (visible === showInteract) return;
//   showInteract = visible;
//   interactBtn.classList.toggle("hidden", !visible);
// }

// // Controls
// const controls = new PointerLockControls(camera, document.body);
// const uiStart = document.getElementById("start");
// uiStart.addEventListener("click", () => {
//   controls.lock();
// });

// controls.addEventListener("lock", () => {
//   document.getElementById("ui").classList.add("hidden");
// });

// controls.addEventListener("unlock", () => {
//   document.getElementById("ui").classList.remove("hidden");
// });

// // Movement
// const keyState = { forward: false, backward: false, left: false, right: false, jump: false, run: false };

// document.addEventListener("keydown", (e) => {
//   switch (e.code) {
//     case "KeyW": keyState.forward = true; break;
//     case "KeyS": keyState.backward = true; break;
//     case "KeyA": keyState.left = true; break;
//     case "KeyD": keyState.right = true; break;
//     case "Space": keyState.jump = true; break;
//     case "ShiftLeft":
//     case "ShiftRight": keyState.run = true; break;
//   }
// });

// document.addEventListener("keyup", (e) => {
//   switch (e.code) {
//     case "KeyW": keyState.forward = false; break;
//     case "KeyS": keyState.backward = false; break;
//     case "KeyA": keyState.left = false; break;
//     case "KeyD": keyState.right = false; break;
//     case "Space": keyState.jump = false; break;
//     case "ShiftLeft":
//     case "ShiftRight": keyState.run = false; break;
//   }
// });

// // Physics
// let velocityY = 0;
// const playerHeight = 1.6;
// const gravity = -25;
// const walkSpeed = 4.0;
// const runMultiplier = 1.8;
// const jumpVelocity = 8.5;
// let isGrounded = false;

// // NPC가 달려가는 상태를 관리하는 객체
// let npcRunAwayState = {
//   running: false,
//   npc: null,
//   startTime: 0,
// };

// const clock = new THREE.Clock();

// function startNpcRunAway(npcToRun) {
//   if (npcRunAwayState.running || !npcToRun) return;

//   npcRunAwayState.running = true;
//   npcRunAwayState.npc = npcToRun;
//   npcRunAwayState.startTime = clock.getElapsedTime();

//   // 사라지는 효과를 위해 재질을 복제합니다.
//   // 이전에 복제되지 않았을 경우에만 복제
//   if (!npcToRun.userData.hasClonedMaterials) {
//     npcToRun.material = npcToRun.material.map(m => m.clone());
//     npcToRun.userData.hasClonedMaterials = true;
//   }
// }

// function updateNpcRunAway(delta) {
//   if (!npcRunAwayState.running) return;

//   const { npc, startTime } = npcRunAwayState;
//   const elapsed = clock.getElapsedTime() - startTime;
  
//   const runSpeed = 5.0; // NPC 달리기 속도
//   const runDuration = 3.0; // 총 달리는 시간 (초)
//   const fadeStartTime = 1.5; // 사라지기 시작하는 시간 (초)

//   // 태양 방향으로 이동
//   const sunDirection = dir.position.clone();
//   sunDirection.y = 0; // 바닥에 붙어서 이동
//   sunDirection.normalize();
  
//   npc.position.add(sunDirection.clone().multiplyScalar(runSpeed * delta));
  
//   // 달려가는 방향을 바라보도록 회전
//   const targetYaw = Math.atan2(sunDirection.x, sunDirection.z);
//   npc.rotation.y = targetYaw;

//   // 커졌다가 작아지는 뛰는 모션 추가
//   const bobbingFrequency = 15; // 뛰는 동작의 빈도
//   const bobbingAmplitude = 0.05; // 뛰는 동작의 크기
//   const scale = 1.0 + Math.sin(elapsed * bobbingFrequency) * bobbingAmplitude;
//   npc.scale.set(scale, scale, scale);

//   // 서서히 사라지는 효과
//   if (elapsed > fadeStartTime) {
//     const fadeDuration = runDuration - fadeStartTime;
//     const fadeProgress = Math.min(1.0, (elapsed - fadeStartTime) / fadeDuration);
//     const opacity = 1.0 - fadeProgress;

//     npc.material.forEach(mat => {
//       mat.transparent = true;
//       mat.opacity = opacity;
//     });
//   }
  
//   // 시간이 다 되면 씬에서 제거
//   if (elapsed >= runDuration) {
//     scene.remove(npc);
//     const index = npcs.indexOf(npc);
//     if (index > -1) {
//       npcs.splice(index, 1);
//     }
    
//     // 상태 초기화
//     npcRunAwayState.running = false;
//     npcRunAwayState.npc = null;
//   }
// }


// function updatePlayer(delta) {
//   const direction = new THREE.Vector3();
//   const right = new THREE.Vector3();
//   camera.getWorldDirection(direction);
//   direction.y = 0;
//   direction.normalize();
//   right.crossVectors(direction, new THREE.Vector3(0, 1, 0)).normalize();

//   const speed = walkSpeed * (keyState.run ? runMultiplier : 1);

//   let forward = 0;
//   let strafe = 0;
//   if (keyState.forward) forward += 1;
//   if (keyState.backward) forward -= 1;
//   if (keyState.right) strafe += 1;
//   if (keyState.left) strafe -= 1;

//   const length = Math.hypot(forward, strafe);
//   if (length > 0) {
//     forward /= length;
//     strafe /= length;
//   }

//   controls.moveForward(forward * speed * delta);
//   controls.moveRight(strafe * speed * delta);

//   velocityY += gravity * delta;
//   let newY = camera.position.y + velocityY * delta;

//   const groundY = playerHeight;
//   if (newY < groundY) {
//     newY = groundY;
//     velocityY = 0;
//     isGrounded = true;
//   } else {
//     isGrounded = false;
//   }

//   if (isGrounded && keyState.jump) {
//     velocityY = jumpVelocity;
//     isGrounded = false;
//   }

//   camera.position.y = newY;
// }

// // Interaction
// const INTERACT_DISTANCE = 3.5; // 더 가까이 가야 뜨도록 조정
// const AUTO_FACE_DISTANCE = 4.0; // 더 가까이 가야 NPC가 쳐다봄

// // 말풍선 높이 조절용 상수 (사용자가 손쉽게 수정)
// const BUBBLE_WORLD_OFFSET = 0.0; // 월드 오프셋은 0으로(거리 영향 제거)
// // 화면 픽셀 오프셋(세로): "말풍선의 바닥(꼬리 기준)"을 NPC 머리보다 얼마나 위로 올릴지
// // 양수일수록 위로 이동 (바닥 y에서 이 값을 빼서 위로 올림)
// const BUBBLE_BOTTOM_OFFSET_PX = -200;
// const BUBBLE_HIDE_DISTANCE = 6.0; // 이 거리보다 멀어지면 말풍선 숨김
// // 크기 스케일 옵션 (거리와 함께 자연스럽게 변화시킬지 결정)
// const BUBBLE_SCALE_WITH_DISTANCE = true; // true면 거리 따라 크기 변화
// const BUBBLE_BASE_DIST = 4.0; // 이 거리에서 1.0배
// const BUBBLE_MIN_SCALE = 0.6; // 너무 멀어져도 이 배율보다 작아지지 않음
// const BUBBLE_MAX_SCALE = 2.4; // 더 가까이 가면 더 크게 보이도록 상향

// // 말풍선 하단 클램프(거리 기반): 멀어질수록 더 아래까지 허용하되 바닥까지는 가지 않게
// const BUBBLE_BOTTOM_LIMIT_NEAR_RATIO = 0.88; // 가까울 때 허용 하한(화면 높이 비율)
// const BUBBLE_BOTTOM_LIMIT_FAR_RATIO  = 0.97; // 충분히 멀 때 허용 하한(바닥 근처)
// const BUBBLE_BOTTOM_LIMIT_NEAR_DIST  = 3.0;  // 이 거리 이하는 near 비율 유지
// const BUBBLE_BOTTOM_LIMIT_FAR_DIST   = 12.0; // 이 거리 이상은 far 비율 고정

// // NPC 머리 기준으로 말풍선 바닥이 아래로 내려갈 수 있는 최대치(화면 px)
// // 너무 멀어질 때도 머리와의 이격이 과하게 벌어지지 않게 제한
// const BUBBLE_MAX_DOWN_FROM_HEAD_NEAR_PX = 70;  // 가까울 때 허용치
// const BUBBLE_MAX_DOWN_FROM_HEAD_FAR_PX  = 140; // 멀 때 허용치

// // 텍스트 크기 제한(px)
// const BUBBLE_TEXT_BASE_PX = 14;   // 기본 폰트 크기
// const BUBBLE_TEXT_MAX_PX = 18;    // 가까울 때 최대 폰트 크기
// const BUBBLE_TEXT_MIN_PX = 12;    // 멀 때 최소 폰트 크기

// // 프리뷰(멀리 있을 때) 설정
// const PREVIEW_TEXT = ". . .";    // 멀리 있을 때 표시할 텍스트(띄어쓰기 포함)
// const PREVIEW_FONT_PX = 22;       // 프리뷰일 때 폰트 크기
// let isPreviewing = false;         // 현재 프리뷰 모드 상태
// const PREVIEW_HYSTERESIS = 0.6;  // 프리뷰 전환 히스테리시스(미터)
// const PREVIEW_STABLE_MS = 180;   // 전환 안정 시간(ms)
// let previewSwitchDueMs = 0;      // 전환 예정 시각(안정화용)

// // 말풍선 스케일 상태(히스테리시스용)
// let bubbleScaleState = 1.0;

// // 아주 멀어지면 말풍선을 사라지게 하는 설정(프리뷰보다 더 멀 때)
// const VANISH_DOTS = true;             // 너무 멀면 말풍선도 숨김
// const BUBBLE_VANISH_DISTANCE = 8.0;   // 이 거리부터 사라짐 고려 시작
// const VANISH_HYSTERESIS = 0.8;        // 히스테리시스(미터)
// const VANISH_STABLE_MS = 180;         // 전환 안정 시간(ms)
// let isBubbleVanished = false;         // 현재 사라짐 상태
// let vanishSwitchDueMs = 0;            // 전환 예정 시각(안정화용)

// // 대사 재생 관련 상수/상태
// const LINE_HOLD_MS = 1200; // 문장 타이핑이 끝난 뒤 화면에 유지되는 시간
// const LINE_GAP_MS = 150;  // 지운 뒤 다음 문장 시작까지의 지연(전환 텀)
// const START_DELAY_MS = 350; // 대화 시작 전 살짝 대기
// let dialogQueue = []; // 문자열 배열
// let currentLineIndex = 0;
// let isLineHold = false; // 문장 유지 단계
// let isLineGap = false;  // 다음 문장 전환 대기 단계
// let linePhaseStartMs = 0; // 현재 단계 시작 시간(ms)
// let isDialogFadingOut = false; // 모든 대사 종료 후 페이드아웃 상태
// const DIALOG_FADE_MS = 400; // 페이드아웃 시간
// const PREVIEW_DOTS = true; // 멀리 있어도 '...' 프리뷰 표시 여부

// let isInDialogMode = false;
// let dialogTargetRotation = 0;
// let dialogStartTime = 0;
// let activeNpc = null; // 대화 및 말풍선/입모션의 대상 NPC
// let isTyping = false;
// let typingIndex = 0;
// let typingSpeed = 130; // ms per character (조금 더 빠르게)
// let typingStartTime = 0;
// let originalNpcScale = 1.0;
// let lastTypingTime = 0; // 마지막 타이핑 시간
// let pauseStartTime = 0; // 일시정지 시작 시간
// let isPaused = false; // 일시정지 상태
// let startDelayStartMs = 0; // 시작 지연 타이머

// // 종료 상태 플래그
// let isConversationEnding = false;

// function updateInteraction(delta) {
//   const playerPos = camera.position;
//   // 최근접 NPC 탐색
//   let nearest = npcs[0];
//   let nearestDist = Infinity;
//   for (const n of npcs) {
//     // 달려가는 NPC는 상호작용 대상에서 제외
//     if (npcRunAwayState.running && npcRunAwayState.npc === n) continue;
//     const d = playerPos.distanceTo(n.position);
//     if (d < nearestDist) { nearestDist = d; nearest = n; }
//   }
  
//   if (!nearest) return; // 상호작용할 NPC가 없으면 종료

//   const distance = nearestDist;

//   // console.log("거리:", distance.toFixed(2));

//   const within = distance < INTERACT_DISTANCE && !npcRunAwayState.running;
//   setInteractVisible(within);

//   // 대화 모드가 아닐 때만 자동 회전
//   if (!isInDialogMode && distance < AUTO_FACE_DISTANCE) {
//     // console.log("자동 회전 중!");
//     const dx = playerPos.x - nearest.position.x;
//     const dz = playerPos.z - nearest.position.z;
//     const targetYaw = Math.atan2(dx, dz);
//     const currentYaw = nearest.rotation.y;
//     let deltaYaw = targetYaw - currentYaw;
    
//     // 각도 차이를 -π ~ π 범위로 정규화
//     while (deltaYaw > Math.PI) deltaYaw -= 2 * Math.PI;
//     while (deltaYaw < -Math.PI) deltaYaw += 2 * Math.PI;
    
//     const turnSpeed = 2.5;
//     const newYaw = currentYaw + Math.max(Math.min(deltaYaw, turnSpeed * delta), -turnSpeed * delta);
//     nearest.rotation.y = newYaw;
//   }

//   // 대화 모드일 때 부드러운 회전 애니메이션
//   if (isInDialogMode && activeNpc) {
//     const elapsed = clock.getElapsedTime() - dialogStartTime;
//     if (elapsed > 0.2) { // 200ms 지연 후 시작
//       const progress = Math.min((elapsed - 0.2) / 0.8, 1); // 0.8초 동안 회전
//       const easeOut = 1 - Math.pow(1 - progress, 3); // ease-out 곡선
      
//       // 현재 회전과 목표 회전 사이를 부드럽게 보간
//       const currentYaw = activeNpc.rotation.y;
//       let deltaYaw = dialogTargetRotation - currentYaw;
      
//       // 각도 차이를 -π ~ π 범위로 정규화
//       while (deltaYaw > Math.PI) deltaYaw -= 2 * Math.PI;
//       while (deltaYaw < -Math.PI) deltaYaw += 2 * Math.PI;
      
//       // 부드러운 회전 적용 (속도 증가)
//       activeNpc.rotation.y += deltaYaw * easeOut * 0.8;
      
//       // console.log("대화 모드 회전:", progress.toFixed(2), "deltaYaw:", deltaYaw.toFixed(3), "현재:", currentYaw.toFixed(3), "목표:", dialogTargetRotation.toFixed(3));
      
//       if (progress >= 1) {
//         isInDialogMode = false;
//         // console.log("대화 모드 종료");
//       }
//     }
//   }

//   // 3D 말풍선 위치 업데이트
//   if (!dialog.classList.contains("hidden")) {
//     updateDialogPosition();
//   }
  
//   // 타이핑/프리뷰/라인 전환은 대화가 열려 있을 때만 동작
//   if (isDialogOpen) {
//     const now = clock.getElapsedTime() * 1000;
//     const elapsed = now - typingStartTime; // ms 기준 통일
//     const fullText = dialogQueue[currentLineIndex] ?? "";

//     // 0) 시작 지연: 지연 동안엔 프리뷰 표기만
//     if (now - startDelayStartMs < START_DELAY_MS) {
//       isPreviewing = true;
//       dialogText.textContent = PREVIEW_TEXT;
//       return; // 아직 타이핑 시작 안 함
//     }
//     // 지연이 끝났으면 타이핑 활성화
//     if (!isTyping && !isLineHold && !isLineGap && currentLineIndex < dialogQueue.length) {
//       if (!isConversationEnding) {
//         isTyping = true;
//         // 타이핑 시작 기준으로 lastTypingTime 재설정(상대 시간)
//         lastTypingTime = (now - typingStartTime) - typingSpeed;
//       }
//     }

//     // 1) 거리 프리뷰: 멀어지면 언제든 '. . .' 로 (공간+시간 히스테리시스)
//     if (PREVIEW_DOTS) {
//       const distance = camera.position.distanceTo((activeNpc||nearest).position);
//       const bubble = dialog.querySelector('.bubble');
//       if (bubble) {
//         const nowMs = now;
//         let wantPreview = isPreviewing;
//         if (!isPreviewing && distance > BUBBLE_HIDE_DISTANCE + PREVIEW_HYSTERESIS) {
//           wantPreview = true;
//         } else if (isPreviewing && distance < BUBBLE_HIDE_DISTANCE - PREVIEW_HYSTERESIS) {
//           wantPreview = false;
//         }
//         // 시간 히스테리시스: 상태 변경은 일정 시간 유지된 후에 확정
//         if (wantPreview !== isPreviewing) {
//           if (previewSwitchDueMs === 0) previewSwitchDueMs = nowMs + PREVIEW_STABLE_MS;
//           if (nowMs >= previewSwitchDueMs) {
//             isPreviewing = wantPreview;
//             previewSwitchDueMs = 0;
//           }
//         } else {
//           previewSwitchDueMs = 0;
//         }
//         if (isPreviewing) dialogText.textContent = PREVIEW_TEXT;
//       }
//     }

//     // 프리뷰보다 더 멀면 말풍선 자체를 숨김(히스테리시스 + 안정 시간)
//     if (VANISH_DOTS) {
//       const distance = camera.position.distanceTo(npc.position);
//       const bubble = dialog.querySelector('.bubble');
//       if (bubble) {
//         const nowMs = now;
//         let wantVanish = isBubbleVanished;
//         if (!isBubbleVanished && distance > BUBBLE_VANISH_DISTANCE + VANISH_HYSTERESIS) {
//           wantVanish = true;
//         } else if (isBubbleVanished && distance < BUBBLE_VANISH_DISTANCE - VANISH_HYSTERESIS) {
//           wantVanish = false;
//         }
//         if (wantVanish !== isBubbleVanished) {
//           if (vanishSwitchDueMs === 0) vanishSwitchDueMs = nowMs + VANISH_STABLE_MS;
//           if (nowMs >= vanishSwitchDueMs) {
//             isBubbleVanished = wantVanish;
//             vanishSwitchDueMs = 0;
//             if (isBubbleVanished) {
//               // 페이드아웃 후 숨김(프리뷰/타이핑 상태는 유지)
//               bubble.style.transition = `opacity 0.25s ease-out, transform 0.25s ease-out`;
//               bubble.style.opacity = '0';
//               setTimeout(() => {
//                 if (isBubbleVanished) bubble.style.display = 'none';
//               }, 260);
//             } else {
//               // 다시 보이게
//               bubble.style.display = 'flex';
//               requestAnimationFrame(() => {
//                 bubble.style.transition = `opacity 0.25s ease-out, transform 0.25s ease-out`;
//                 bubble.style.opacity = '1';
//               });
//             }
//           }
//         } else {
//           vanishSwitchDueMs = 0;
//         }
//       }
//     }

//     // 2) 타이핑/단계 전환 로직
//     if (isTyping) {
//       if (typingIndex < fullText.length) {
//         const currentChar = fullText[typingIndex];
//         if (currentChar === " ") {
//           if (!isPaused) { isPaused = true; pauseStartTime = elapsed; }
//           if (elapsed - pauseStartTime >= 600) { typingIndex++; isPaused = false; lastTypingTime = elapsed; }
//         } else {
//           if (!isPaused) {
//             const timeSinceLastChar = elapsed - lastTypingTime;
//             if (timeSinceLastChar >= typingSpeed) { typingIndex++; lastTypingTime = elapsed; }
//           }
//         }
//         let displayText = ""; for (let i = 0; i < typingIndex; i++) displayText += fullText[i];
//         if (!isPreviewing) dialogText.textContent = displayText; // 프리뷰 중엔 덮어쓰지 않음
//       }
//       if (typingIndex >= fullText.length) { const nowMs = now; if (!isLineHold && !isLineGap) { isLineHold = true; linePhaseStartMs = nowMs; } isTyping = false; }
//     } else {
//       if (isLineHold && now - linePhaseStartMs >= LINE_HOLD_MS) { isLineHold = false; isLineGap = true; linePhaseStartMs = now; dialogText.textContent = ""; }
//       if (isLineGap && now - linePhaseStartMs >= LINE_GAP_MS) {
//         isLineGap = false; typingIndex = 0; const elapsedNow = now - typingStartTime; lastTypingTime = elapsedNow - typingSpeed;
//         if (currentLineIndex + 1 < dialogQueue.length) { currentLineIndex++; isTyping = true; }
//         else { const bubble = dialog.querySelector('.bubble'); if (bubble && !isDialogFadingOut) { isDialogFadingOut = true; isConversationEnding = true; currentLineIndex = dialogQueue.length; bubble.style.transition = `opacity ${DIALOG_FADE_MS}ms ease-out, transform .3s ease-out`; bubble.style.opacity = '0'; setTimeout(() => { bubble.style.display = 'none'; isDialogOpen = false; isDialogFadingOut = false; 
//               // 대화 상태 완전 종료
//               isTyping = false;
//               isLineHold = false;
//               isLineGap = false;
//               isPaused = false;
//               isPreviewing = false;
//               typingIndex = 0;
//               dialogQueue = [];
//               typingStartTime = 0;
//               startDelayStartMs = 0;
//               isConversationEnding = false;
//               // 입 모션 복원
//               (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
              
//               // 대화가 끝나면 NPC가 달려가도록 함수 호출
//               if (activeNpc) {
//                 startNpcRunAway(activeNpc);
//                 activeNpc = null; // 대화가 끝났으므로 activeNpc 초기화
//               }

//               }, DIALOG_FADE_MS + 20); } }
//          // 모든 문장 종료 이후 입 모션 정지
//          (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
//        }
//      }
//    }

//   // 박스 크기 애니메이션 (입 모션)
//   if (!isPreviewing && (isTyping || isPaused)) {
//     const elapsedMs = clock.getElapsedTime() * 1000 - typingStartTime;
//     const fullTextForMouth = dialogQueue[currentLineIndex] ?? "";

//     if (isTyping && !isPaused) {
//       const timeSinceLastChar = elapsedMs - lastTypingTime;
//       const charProgress = timeSinceLastChar / typingSpeed; // 0~1 범위

//       const currentChar = fullTextForMouth[typingIndex - 1];
//       const isActualText = currentChar && currentChar !== " " && currentChar !== "." && currentChar !== "," && currentChar !== "?" && currentChar !== "!";

//       if (isActualText && charProgress >= 0 && charProgress <= 0.5) {
//         const scale = 1.0 + 0.1 * Math.sin(charProgress * Math.PI / 0.5);
//         (activeNpc||nearest).scale.set(scale, scale, scale);
//         if (charProgress >= 0.1 && charProgress <= 0.2) {
//           let displayText = "";
//           for (let i = 0; i < typingIndex; i++) displayText += fullTextForMouth[i];
//           dialogText.textContent = displayText;
//         }
//       } else {
//         (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
//       }
//     } else if (isPaused) {
//       const pauseProgress = (elapsedMs - pauseStartTime) / 600; // 0~1 범위
//       if (pauseProgress >= 0 && pauseProgress <= 0.3) {
//         const scale = 1.0 + 0.08 * Math.sin(pauseProgress * Math.PI / 0.3);
//         (activeNpc||nearest).scale.set(scale, scale, scale);
//       } else {
//         (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
//       }
//     }
//   }
//   // 프리뷰 중일 때는 입 모션 정지(원래 크기 유지)
//   if (isPreviewing) {
//     (activeNpc||nearest).scale.set(originalNpcScale, originalNpcScale, originalNpcScale);
//   }

//   // 선택지 UI 위치 업데이트
//   updateChoicesPosition();
//   // 선택지 가시성 업데이트
//   updateChoicesVisibility(distance);
// }

// function updateDialogPosition() {
//   // 말풍선은 활성 NPC(대화 중) → 없으면 최근접 NPC 기준
//   let anchor = activeNpc;
//   if (!anchor) {
//     let minD = Infinity; let pick = npcs[0];
//     const cam = camera.position;
//     for (const n of npcs) {
//       const d = cam.distanceTo(n.position);
//       if (d < minD) { minD = d; pick = n; }
//     }
//     anchor = pick;
//   }
//   if (!anchor) return; // NPC가 아무도 없으면 종료
  
//   const npcPos = anchor.position.clone();
//   const cardHeight = (typeof npcHeight !== 'undefined' ? npcHeight : 2.0);
//   // 스케일과 무관한 고정 머리 높이 기준(메쉬의 원래 높이 사용)
//   const headWorld = new THREE.Vector3(npcPos.x, npcPos.y + cardHeight + BUBBLE_WORLD_OFFSET, npcPos.z);

//   const bubble = dialog.querySelector('.bubble');
//   if (!bubble) return;

//   // 화면 좌표로 투영
//   const screenPos = headWorld.clone().project(camera);
//   if (screenPos.z >= 1) { bubble.style.display = 'none'; return; }

//   const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
//   const yBottom = (-screenPos.y * 0.5 + 0.5) * window.innerHeight; // 말풍선 바닥(머리 위치를 투영)

//   // 크기 스케일(거리 기반 + 히스테리시스)
//   let scale = 1.0;
//   if (BUBBLE_SCALE_WITH_DISTANCE) {
//     const dist = camera.position.distanceTo(anchor.position);
//     const targetScale = THREE.MathUtils.clamp(BUBBLE_BASE_DIST / dist, BUBBLE_MIN_SCALE, BUBBLE_MAX_SCALE);
//     const isGettingCloser = targetScale > bubbleScaleState;
//     const lerpAlpha = isGettingCloser ? 0.35 : 0.12;
//     bubbleScaleState = THREE.MathUtils.lerp(bubbleScaleState, targetScale, lerpAlpha);
//     scale = bubbleScaleState;
//   }

//   const baseW = 150, baseH = 60;
//   bubble.style.width = `${baseW}px`;
//   bubble.style.height = `${baseH}px`;

//   // 바닥 y를 오프셋(스케일 반영)으로 이동 후, 화면 하단 클램프
//   const effectiveOffsetPx = BUBBLE_BOTTOM_OFFSET_PX * Math.max(scale, 0.6);
//   let yBottomWithOffset = yBottom - effectiveOffsetPx;
//   // NPC 머리 기준 최대 하강치(거리-보간)로 추가 제한
//   const distForClamp = camera.position.distanceTo(anchor.position);
//   const t2 = THREE.MathUtils.clamp(
//     (distForClamp - BUBBLE_BOTTOM_LIMIT_NEAR_DIST) / (BUBBLE_BOTTOM_LIMIT_FAR_DIST - BUBBLE_BOTTOM_LIMIT_NEAR_DIST),
//     0, 1
//   );
//   const maxDownPx = THREE.MathUtils.lerp(
//     BUBBLE_MAX_DOWN_FROM_HEAD_NEAR_PX,
//     BUBBLE_MAX_DOWN_FROM_HEAD_FAR_PX,
//     t2
//   );
//   const maxBottomFromHead = yBottom + maxDownPx; // 머리에서 아래로 최대 하강치
//   yBottomWithOffset = Math.min(yBottomWithOffset, maxBottomFromHead);
//   // 거리 기반 하한 비율 보간(near~far)
//   const t = THREE.MathUtils.clamp(
//     (distForClamp - BUBBLE_BOTTOM_LIMIT_NEAR_DIST) / (BUBBLE_BOTTOM_LIMIT_FAR_DIST - BUBBLE_BOTTOM_LIMIT_NEAR_DIST),
//     0,
//     1
//   );
//   // 가깝고 멀 때 모두 NPC 머리 기준에서 너무 멀어지지 않도록 스케일 보정(멀수록 약간만 완화)
//   const bottomRatio = THREE.MathUtils.lerp(
//     BUBBLE_BOTTOM_LIMIT_NEAR_RATIO,
//     BUBBLE_BOTTOM_LIMIT_FAR_RATIO,
//     t
//   );
//   const maxBottomPx = window.innerHeight * bottomRatio;
//   const clampedBottom = Math.min(yBottomWithOffset, maxBottomPx);

//   bubble.style.left = `${x}px`;
//   // translateY(-100%)이므로 top은 "바닥 y"로 설정하면 자동으로 위로 한 높이만큼 올라감
//   bubble.style.top = `${clampedBottom}px`;
//   bubble.style.transform = `translate(-50%, -100%) scale(${scale})`;
//   bubble.style.display = 'flex';

//   if (isPreviewing) {
//     dialogText.style.fontSize = `${PREVIEW_FONT_PX}px`;
//   } else {
//     const scaledFont = BUBBLE_TEXT_BASE_PX * Math.min(scale, 1.4);
//     const clampedFont = THREE.MathUtils.clamp(Math.round(scaledFont), BUBBLE_TEXT_MIN_PX, BUBBLE_TEXT_MAX_PX);
//     dialogText.style.fontSize = `${clampedFont}px`;
//   }
// }

// function rotateNpc180() {
//   // console.log("rotateNpc180 호출됨!");
  
//   // 대화 모드 시작
//   isInDialogMode = true;
//   dialogStartTime = clock.getElapsedTime();
  
//   // 목표 회전 각도 계산 (플레이어를 향해)
//   const playerPos = camera.position;
//   // 대화 대상 선택: 활성 NPC 없으면 최근접 NPC
//   if (!activeNpc) {
//     let best = npcs[0]; let bestD = Infinity;
//     for (const n of npcs) {
//       if (npcRunAwayState.running && npcRunAwayState.npc === n) continue;
//       const d = playerPos.distanceTo(n.position);
//       if (d < bestD) { bestD = d; best = n; }
//     }
//     if (!best) return;
//     activeNpc = best;
//   }
//   const npcPos = activeNpc.position;
//   const dx = playerPos.x - npcPos.x;
//   const dz = playerPos.z - npcPos.z;
//   dialogTargetRotation = Math.atan2(dx, dz);
  
//   // console.log("목표 회전 각도:", dialogTargetRotation.toFixed(3));
// }

// function openDialog(text) {
//   // 항상 상태 초기화(재시작 보장)
//   isTyping = false; // 지연이 끝나면 true로 전환
//   isLineHold = false;
//   isLineGap = false;
//   isDialogFadingOut = false;
//   typingIndex = 0;
//   typingStartTime = clock.getElapsedTime() * 1000; // ms 기준
//   lastTypingTime = -typingSpeed; // 상대시간 기준 첫 글자 즉시
//   isPaused = false;
//   startDelayStartMs = typingStartTime; // 지연 시작 시각

//   dialog.classList.remove("hidden");
//   isDialogOpen = true;
  
//   // 입력 파싱
//   if (Array.isArray(text)) {
//     dialogQueue = text.filter(t => typeof t === 'string');
//   } else if (typeof text === 'string') {
//     if (text.includes(',')) dialogQueue = text.split(',').map(s => s.trim()).filter(Boolean);
//     else dialogQueue = [text];
//   } else {
//     dialogQueue = ["..."];
//   }
//   currentLineIndex = 0;
//   dialogText.textContent = "";
  
//   // 말풍선 표시 애니메이션 준비
//   const bubble = dialog.querySelector('.bubble');
//   if (bubble) {
//     bubble.style.display = 'none';
//     bubble.style.opacity = '0';
//     bubble.style.transition = 'none';
//     updateDialogPosition();
//     setTimeout(() => {
//       bubble.style.display = 'flex';
//       requestAnimationFrame(() => {
//         bubble.style.transition = 'opacity 0.3s ease-out, transform 0.3s ease-out';
//         bubble.style.opacity = '1';
//       });
//     }, 10);
//   }
//   // console.log("대화 준비: 시작 지연", START_DELAY_MS, 'ms');
// }

// function closeDialog() {
//   dialog.classList.add("hidden");
//   isDialogOpen = false;
// }

// // 유틸: 대화 상태 리셋(강제 종료)
// function resetDialog() {
//   isTyping = false;
//   isLineHold = false;
//   isLineGap = false;
//   isDialogFadingOut = false;
//   typingIndex = 0;
//   dialogQueue = [];
//   const bubble = dialog.querySelector('.bubble');
//   if (bubble) {
//     bubble.style.transition = 'none';
//     bubble.style.opacity = '0';
//     bubble.style.display = 'none';
//   }
//   isDialogOpen = false;
// }


// // 공통 대사 설정(원하는 대사 배열로 수정)
// const DIALOG_LINES = [
//   "안녕하세요. 오늘 날씨가 참 좋네요.",
//   "잠깐 산책이라도 하실래요?",
//   "카페에서 차 한 잔 하며 이야기 나눠도 좋아요."
// ];
// interactBtn.addEventListener("click", () => {
//   resetDialog();
//   rotateNpc180();
//   openDialog(DIALOG_LINES);
// });

// document.addEventListener("keydown", (e) => {
//   if (e.code === "KeyE" && showInteract) {
//     resetDialog();
//     rotateNpc180();
//     openDialog(DIALOG_LINES);
//   }
// });






// // // interactBtn.addEventListener("click", () => {
// // //   if (isDialogOpen) return;
// // //   rotateNpc180();
// // //   openDialog(["안녕하세요", "반갑습니다"]);
// // // });

// // // document.addEventListener("keydown", (e) => {
// // //   if (e.code === "KeyE" && showInteract) {
// // //     if (!isDialogOpen) {
// // //       rotateNpc180();
// // //       openDialog(["안녕하세요", "반갑습니다"]);
// // //     }
// // //   }
// // // });

// if (dialogClose) {
//   dialogClose.addEventListener("click", closeDialog);
// }

// // 선택지 UI 참조
// const choicesEl = document.getElementById('choices');
// const choiceTalkBtn = document.getElementById('choiceTalk');
// const choiceExitBtn = document.getElementById('choiceExit');

// // '대화하기' 클릭 → 대화 시작
// if (choiceTalkBtn) {
//   choiceTalkBtn.addEventListener('click', () => {
//     resetDialog();
//     rotateNpc180();
//     openDialog(DIALOG_LINES);
//     choicesEl?.classList.add('hidden');
//   });
// }

// function updateChoicesPosition() {
//   if (!choicesEl) return;
//   // NPC 하단 중앙에 배치 (사진처럼 패널 아래쪽 중앙)
//   const cardHeight = (typeof npcHeight !== 'undefined' ? npcHeight : 2.0);

//   // NPC 패널의 하단 쪽(약 15~20% 높이) 지점을 앵커로 사용합니다.
//   // 최근접 NPC 기준으로 버튼 위치
//   let anchor = npcs[0];
//   let minD = Infinity;
//   const cam = camera.position;
//   for (const n of npcs) {
//     if (npcRunAwayState.running && npcRunAwayState.npc === n) continue;
//     const d = cam.distanceTo(n.position);
//     if (d < minD) { minD = d; anchor = n; }
//   }
  
//   if (!anchor) { 
//     if (choicesEl) choicesEl.classList.add('hidden'); 
//     return;
//   }
  
//   const anchorWorld = anchor.position.clone().add(new THREE.Vector3(0, cardHeight * 0.18, 0));
//   const screenPos = anchorWorld.clone().project(camera);
//   if (screenPos.z >= 1) { choicesEl.classList.add('hidden'); return; }

//   const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
//   const y = (-screenPos.y * 0.5 + 0.5) * window.innerHeight;

//   if (choiceTalkBtn) {
//     choiceTalkBtn.style.left = `${x}px`;
//     choiceTalkBtn.style.top = `${y}px`;
//     choiceTalkBtn.style.transform = 'translate(-50%, -50%)';
//   }
// }

// function updateChoicesVisibility(distance) {
//   if (!choicesEl) return;
//   const shouldShow = distance < INTERACT_DISTANCE && !isDialogOpen;
//   const btn = choiceTalkBtn;
//   if (!btn) return;
//   if (shouldShow) {
//     // 처음 보일 때도 자연스럽게 페이드/슬라이드 인
//     choicesEl.classList.remove('hidden');
//     requestAnimationFrame(() => {
//       btn.classList.add('is-visible');
//     });
//   } else {
//     // 페이드 아웃 후 숨김
//     btn.classList.remove('is-visible');
//     // transition 시간보다 약간 길게 대기 후 hidden 처리
//     setTimeout(() => {
//       if (!btn.classList.contains('is-visible')) {
//         choicesEl.classList.add('hidden');
//       }
//     }, 300);
//   }
// }

// // 조준점 기반 선택지 hover/활성화
// function updateReticleHover() {
//   if (!choicesEl || choicesEl.classList.contains('hidden')) return null;
//   const centerX = window.innerWidth / 2;
//   const centerY = window.innerHeight / 2;
//   const nodes = [choiceTalkBtn];
//   let active = null;
//   nodes.forEach((btn) => {
//     if (!btn || btn.offsetParent === null) return; // 표시되지 않으면 skip
//     const rect = btn.getBoundingClientRect();
//     const hit = centerX >= rect.left && centerX <= rect.right && centerY >= rect.top && centerY <= rect.bottom;
//     if (hit) { btn.classList.add('hover'); active = btn; }
//     else btn.classList.remove('hover');
//   });
//   return active;
// }

// // 키/마우스 활성화
// document.addEventListener('keydown', (e) => {
//   // 대화 시작은 Enter만 허용 (Space=점프, E 제거)
//   if (e.code === 'Enter') {
//     const active = updateReticleHover();
//     if (active) { active.click(); return; }
//     // 선택지가 없으면 E키 기본 동작으로 대화 시작
//     if (!isDialogOpen) {
//       resetDialog();
//       rotateNpc180();
//       openDialog(DIALOG_LINES);
//     }
//   }
// });

// // 마우스 클릭(좌클릭)로도 조준점 대상 실행
// document.addEventListener('mousedown', (e) => {
//   if (e.button !== 0) return; // 좌클릭만
//   const active = updateReticleHover();
//   if (active) active.click();
// });

// // 포인터 디바이스(터치 포함) 대응
// document.addEventListener('pointerdown', (e) => {
//   if (e.button && e.button !== 0) return;
//   const active = updateReticleHover();
//   if (active) active.click();
// });

// // Resize
// function onResize() {
//   camera.aspect = window.innerWidth / window.innerHeight;
//   camera.updateProjectionMatrix();
//   renderer.setSize(window.innerWidth, window.innerHeight);
// }
// window.addEventListener("resize", onResize);

// // Main loop
// function gameLoop() {
//   const delta = clock.getDelta();
//   updatePlayer(delta);
// // 단일 NPC 전역 로직으로 복원
//   updateInteraction(delta);
//   updateNpcRunAway(delta);
  
//   // 가장 가까운 NPC를 기준으로 대화하기 버튼 가시성/위치 업데이트
//   let nearest = npcs[0];
//   let nearestDist = Infinity;
//   const cam = camera.position;
//   for (const n of npcs) {
//     if (npcRunAwayState.running && npcRunAwayState.npc === n) continue;
//     const d = cam.distanceTo(n.position);
//     if (d < nearestDist) { nearestDist = d; nearest = n; }
//   }
  
//   if (choicesEl && choiceTalkBtn && nearest) {
//     if (nearestDist < INTERACT_DISTANCE) {
//       choicesEl.classList.remove('hidden');
//       choiceTalkBtn.classList.add('is-visible');
//       showInteract = true;
//     } else {
//       choiceTalkBtn.classList.remove('is-visible');
//       setTimeout(() => { if (!choiceTalkBtn.classList.contains('is-visible')) choicesEl.classList.add('hidden'); }, 280);
//       showInteract = false;
//     }
//     // 위치는 기존 함수가 최근접 NPC 기준으로 계산
//     updateChoicesPosition();
//   } else if (choicesEl) {
//     choicesEl.classList.add('hidden');
//   }
  
//   updateReticleHover();
//   renderer.render(scene, camera);
//   requestAnimationFrame(gameLoop);
// }

// console.log("게임 시작!");
// alignNpcToSunAndPlacePlayer();
// // spawnExtraNpcs(); // 다중 NPC 비활성화
// gameLoop();
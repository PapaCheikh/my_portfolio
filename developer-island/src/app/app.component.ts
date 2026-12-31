import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import * as THREE from 'three';

type ZoneId = 'home' | 'projects' | 'tech' | 'journey' | 'contact';
interface IslandZone {
  id: ZoneId;
  label: string;
  title: string;
  description: string;
  position: THREE.Vector3;
  color: number;
}
interface DataCore {
  zoneId: ZoneId;
  group: THREE.Group;
  position: THREE.Vector3;
}
interface ZoneReveal {
  group: THREE.Group;
  rings: THREE.Mesh[];
  materials: THREE.MeshBasicMaterial[];
  light: THREE.PointLight;
  elapsed: number;
}

@Component({
  selector: 'pcg-root',
  standalone: true,
  template: `
    <main class="experience">
      <canvas #sceneCanvas class="scene" tabindex="0" (click)="lockPointer()" (pointerdown)="onCanvasPointerDown($event)" (pointermove)="onCanvasPointerMove($event)" (pointerup)="onCanvasPointerUp($event)" (pointercancel)="onCanvasPointerUp($event)" (lostpointercapture)="onCanvasPointerUp($event)" aria-label="Île 3D interactive. Utilisez ZQSD ou WASD pour vous déplacer. Sur écran tactile, faites glisser un doigt sur la scène pour orienter la caméra."></canvas>
      <div class="vignette" aria-hidden="true"></div>

      <header class="topbar">
        <a class="brand" href="#" (click)="goHome($event)" aria-label="Retour au point de départ">
          <span class="brand-mark">PCG</span>
          <span class="brand-copy">DEVELOPER <b>ISLAND</b></span>
        </a>
        <div class="top-status"><span class="status-dot"></span> PORTFOLIO INTERACTIF <span class="status-divider">/</span> 3D WORLD</div>
        <button class="sound-button" type="button" (click)="toggleHelp()">{{ showHelp ? 'Masquer l’aide' : 'Commandes' }}</button>
      </header>

      <section class="intro" [class.compact]="hasStarted">
        <p class="eyebrow"><span></span> FULL-STACK DEVELOPER · FRANCE</p>
        <h1>Explore my<br><em>digital world.</em></h1>
        <p class="intro-copy">Bienvenue sur mon île. Découvrez mes projets, mon parcours et les technologies que je transforme en expériences utiles.</p>
        <button class="primary-button" type="button" (click)="startExploring()">
          {{ hasStarted ? 'Reprendre l’exploration' : 'Explorer l’île' }} <span>↗</span>
        </button>
        <div class="intro-foot">PAPA CHEIKH GNINGUE <span>·</span> PORTFOLIO 2026</div>
      </section>

      <aside class="zone-card" [class.visible]="activeZone !== null" aria-live="polite">
        @if (activeZone; as zone) {
          <button class="close-card" type="button" aria-label="Fermer le panneau" (click)="activeZone = null">×</button>
          <p class="eyebrow"><span></span> ISLAND LOCATION</p>
          <h2>{{ zone.title }}</h2>
          <p>{{ zone.description }}</p>
          @switch (zone.id) {
            @case ('home') {
              <div class="detail-list">
                <span>FULL-STACK DEVELOPER</span>
                <span>ANGULAR · TYPESCRIPT · JAVA · SPRING BOOT</span>
                <span>FRANCE</span>
              </div>
            }
            @case ('projects') {
              <div class="detail-list">
                <span><b>LOGIKA</b> — plateforme de suivi logistique</span>
                <span><b>MEDSEN</b> — plateforme e-santé IHE</span>
                <span><b>TEKK-TEGUI</b> — application mobile</span>
                <span><b>LOGIDOO</b> — application mobile</span>
              </div>
            }
            @case ('tech') {
              <div class="skill-tags">
                @for (skill of ['Angular', 'TypeScript', 'JavaScript', 'Java', 'Spring Boot', 'NestJS', 'Flutter', 'Docker', 'Keycloak', 'AWS', 'Jenkins']; track skill) {
                  <span>{{ skill }}</span>
                }
              </div>
            }
            @case ('journey') {
              <div class="detail-list">
                <span><b>Oct. 2026 — aujourd’hui</b> · Picomto</span>
                <span><b>Déc. 2025 — janv. 2026</b> · Publishmark</span>
                <span><b>Févr. 2024 — oct. 2025</b> · MEDSEN</span>
                <span><b>Janv. 2023 — févr. 2024</b> · Team-X Group</span>
                <span><b>Oct. 2018 — juil. 2023</b> · Master, ESP Dakar</span>
                <span><b>Sept. 2025 — juin 2027</b> · Master, EPSI</span>
              </div>
            }
            @case ('contact') {
              <div class="contact-actions">
                <a href="mailto:papacheikh.dev@gmail.com">M’envoyer un email ↗</a>
                <a href="tel:+33743618409">M’appeler : +33 7 43 61 84 09 ↗</a>
                <a href="https://www.linkedin.com/in/papa-cheikh-gningue/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href="https://github.com/PapaCheikh" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
                <a href="https://raw.githubusercontent.com/PapaCheikh/my_portfolio/main/assets/CV_Papa_Cheikh_GNINGUE.pdf" target="_blank" rel="noopener noreferrer">Consulter mon CV ↗</a>
              </div>
            }
          }
          <button class="enter-zone-button" type="button" (click)="enterZone(zone)">Ouvrir le terminal de cette zone <span>↗</span></button>
          @if (zone.id !== 'contact') {
            <div class="zone-action">ZONE DISCOVERED <span>↗</span></div>
          }
        }
      </aside>

      @if (interiorZone; as interior) {
        <section class="interior-overlay" role="dialog" aria-modal="true" [attr.aria-label]="interior.title">
          <div class="interior-window">
            <button class="close-card" type="button" aria-label="Fermer le terminal" (click)="interiorZone = null">×</button>
            <p class="eyebrow"><span></span> ISLAND INTERACTIVE TERMINAL</p>
            <p class="terminal-index">ZONE 0{{ zones.indexOf(interior) + 1 }} / 05</p>
            <h2>{{ interior.title }}</h2>
            <p class="terminal-description">{{ interior.description }}</p>
            @switch (interior.id) {
              @case ('home') {
                <div class="terminal-grid">
                  <article><b>PROFIL</b><span>Développeur Full-Stack Java avec 4 ans d’expérience, spécialisé dans les applications web et mobiles.</span></article>
                  <article><b>POSTE ACTUEL</b><span>Développeur front-end chez Picomto · octobre 2026 – aujourd’hui · Lille, France.</span></article>
                  <article><b>EXPERTISE</b><span>Java · Spring Boot · Angular · NestJS · Flutter · API REST · microservices.</span></article>
                  <article><b>ENVIRONNEMENT</b><span>Docker · Keycloak · AWS · CI/CD · méthodes Agile / Scrum.</span></article>
                  <article><b>LANGUES</b><span>Français : courant professionnel. Anglais : usage professionnel.</span></article>
                  <article><b>PROFIL LINKEDIN</b><a href="https://www.linkedin.com/in/papa-cheikh-gningue/" target="_blank" rel="noopener noreferrer">Consulter mon profil LinkedIn ↗</a></article>
                </div>
              }
              @case ('projects') {
                <h3 class="terminal-section-title">Réalisations professionnelles</h3>
                <div class="terminal-grid">
                  <article><b>LOGIKA · TEAM-X GROUP</b><span>Plateforme logistique web permettant le suivi de colis aériens et maritimes, avec notifications en temps réel à chaque étape du transport.</span><small>Contribution : développement de la plateforme sous Angular.</small></article>
                  <article><b>MEDSEN · E-SANTÉ</b><span>Plateforme e-santé interopérable conforme au standard IHE, facilitant l’échange sécurisé de données médicales entre hôpitaux et structures de santé.</span><small>Contribution : interfaces web Angular et application mobile Flutter, intégration avec les services Spring Boot et Keycloak.</small></article>
                  <article><b>TEKK-TEGUI · TEAM-X GROUP</b><span>Application mobile développée et maintenue dans le cadre de plusieurs solutions web et mobiles de Team-X Group.</span><small>Technologies mentionnées dans le CV : Flutter, backend RESTful et Keycloak.</small></article>
                  <article><b>LOGIDOO · TEAM-X GROUP</b><span>Application mobile développée et maintenue dans le cadre des solutions de Team-X Group.</span><small>Technologies mentionnées dans le CV : Flutter, backend RESTful et Keycloak.</small></article>
                  <article><b>PUBLISHMARK · PAGES UTILISATEURS</b><span>Fonctionnalité de création de pages personnalisées pour les créateurs de contenus vidéo et les entreprises, avec évolution possible vers une offre premium et une gestion des droits.</span><small>Contribution : conception front-end, création, édition et gestion des pages, intégration UX/UI.</small></article>
                  <article><b>FLEUR DE LYS · CRM</b><span>CRM interne de gestion client destiné à centraliser les interactions, le suivi des réservations et l’historique client.</span><small>WordPress · MySQL. Le CV indique une réduction de 50 % du temps de suivi client.</small></article>
                  <article><b>ESP DAKAR · E-LEARNING</b><span>Plateforme Moodle pour la mise en ligne des cours, la gestion des évaluations et le suivi des étudiants.</span><small>Moodle · MySQL. Le CV indique plus de 300 étudiants utilisateurs en trois mois.</small></article>
                </div>
                <p class="terminal-note">Les projets sont présentés à partir des expériences décrites dans le CV. Aucun lien de démonstration public n’est indiqué dans le document ; les fiches sont donc informatives.</p>
              }
              @case ('tech') {
                <h3 class="terminal-section-title">Stack technique</h3>
                <div class="terminal-grid">
                  <article><b>FRONTEND</b><span>Angular · TypeScript · JavaScript</span></article>
                  <article><b>BACKEND</b><span>Java · Spring Boot · NestJS</span></article>
                  <article><b>MOBILE</b><span>Flutter</span></article>
                  <article><b>ARCHITECTURE</b><span>API REST · Microservices · Interopérabilité IHE</span></article>
                  <article><b>INFRASTRUCTURE & CLOUD</b><span>Docker · AWS</span></article>
                  <article><b>SÉCURITÉ & DELIVERY</b><span>Keycloak · Jenkins · CI/CD</span></article>
                  <article><b>COLLABORATION</b><span>Agile · Scrum · travail avec équipes produit, design et backend</span></article>
                </div>
                <p class="terminal-note">Technologies et pratiques reprises du résumé et des expériences du CV LinkedIn.</p>
              }
              @case ('journey') {
                <h3 class="terminal-section-title">Expériences professionnelles</h3>
                <div class="terminal-timeline">
                  <p><b>Oct. 2026 – aujourd’hui · Picomto</b><span>Développeur front-end · Lille, France. Le CV ne détaille pas encore les missions de ce poste.</span></p>
                  <p><b>Déc. 2025 – janv. 2026 · Publishmark</b><span>Développeur Full Stack. Conception et développement d’un module de pages personnalisées pour créateurs et entreprises : création, édition, options premium, droits d’accès et intégration au module social.</span></p>
                  <p><b>Févr. 2024 – oct. 2025 · MEDSEN</b><span>Développeur Full Stack. Plateforme e-santé interopérable IHE. Interfaces Angular, application mobile Flutter et intégration des services Spring Boot et Keycloak. Le CV indique une réduction de 25 % du temps de livraison des sprints.</span></p>
                  <p><b>Janv. 2023 – févr. 2024 · Team-X Group</b><span>Développeur Full Stack. Développement de Logika sous Angular et des applications mobiles Tekk-Tegui et Logidoo sous Flutter. Le CV indique +30 % d’amélioration des performances front-end.</span></p>
                  <p><b>Juil. 2020 – janv. 2021 · Hôtel Fleur de Lys</b><span>Développeur logiciels. Conception d’un CRM WordPress / MySQL pour la gestion client, les réservations et l’historique des interactions. Le CV indique 50 % de réduction du temps de suivi client.</span></p>
                  <p><b>Juil. 2019 – janv. 2020 · École Supérieure Polytechnique de Dakar</b><span>Développeur logiciels. Installation, configuration et personnalisation d’une plateforme Moodle e-learning avec MySQL, gestion des cours et évaluations, formation des utilisateurs.</span></p>
                </div>
                <h3 class="terminal-section-title">Formations</h3>
                <div class="terminal-grid">
                  <article><b>SEPT. 2025 – JUIN 2027 · EPSI</b><span>Master, Computer Science.</span></article>
                  <article><b>OCT. 2018 – JUIL. 2023 · ESP DAKAR</b><span>Master, Génie logiciel & Systèmes d’information.</span></article>
                </div>
                <p class="terminal-note">Dates et intitulés reproduits depuis le CV fourni. Le poste Picomto est listé sans description détaillée, conformément au document.</p>
              }
              @case ('contact') {
                <div class="terminal-grid">
                  <article><b>EMAIL</b><a href="mailto:papacheikh.dev@gmail.com">papacheikh.dev@gmail.com ↗</a></article>
                  <article><b>TÉLÉPHONE</b><a href="tel:+33743618409">+33 7 43 61 84 09 ↗</a></article>
                  <article><b>LINKEDIN</b><a href="https://www.linkedin.com/in/papa-cheikh-gningue/" target="_blank" rel="noopener noreferrer">linkedin.com/in/papa-cheikh-gningue ↗</a></article>
                  <article><b>GITHUB</b><a href="https://github.com/PapaCheikh" target="_blank" rel="noopener noreferrer">github.com/PapaCheikh ↗</a></article>
                  <article><b>PORTFOLIO ACTUEL</b><a href="https://papacheikh.vercel.app/" target="_blank" rel="noopener noreferrer">papacheikh.vercel.app ↗</a></article>
                </div>
                <p class="terminal-note">Les coordonnées affichées proviennent du CV fourni. Utilise l’email ou le téléphone pour me contacter directement.</p>
              }
            }
            <div class="terminal-footer"><span>DATA CORE {{ collectedData.size }} / 05</span><button type="button" (click)="interiorZone = null">Retour à l’île</button></div>
          </div>
        </section>
      }

      <section class="mission-panel" aria-label="Progression de l’exploration">
        <div class="mission-heading"><span>MISSION PRINCIPALE</span><b>{{ visitedZones.size }} / 05</b></div>
        <p>Explore les cinq secteurs de Developer Island</p>
        <div class="mission-progress" role="progressbar" aria-label="Zones explorées" aria-valuemin="0" aria-valuemax="5" [attr.aria-valuenow]="visitedZones.size"><span [style.width.%]="visitedZones.size * 20"></span></div>
        <div class="mission-collect">Fragments de données <b>{{ collectedData.size }} / 05</b></div>
        <small role="status" aria-live="polite" aria-atomic="true">{{ interactionMessage }}</small>
      </section>

      <nav class="zone-nav" aria-label="Navigation des zones">
        @for (zone of zones; track zone.id) {
          <button type="button" [class.selected]="activeZone?.id === zone.id" [attr.aria-current]="activeZone?.id === zone.id ? 'location' : null" (click)="travelTo(zone)" [attr.aria-label]="'Découvrir ' + zone.label">
            <span class="nav-index">0{{ $index + 1 }}</span>{{ zone.label }}
          </button>
        }
      </nav>

      @if (showHelp) {
        <section class="help-panel">
          <button class="close-card" type="button" aria-label="Fermer l’aide" (click)="showHelp = false">×</button>
          <p class="eyebrow"><span></span> HOW TO EXPLORE</p>
          <h2>À toi de jouer.</h2>
          <div class="key-row"><kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd><span>Se déplacer</span></div>
          <div class="key-row"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>Alternative clavier</span></div>
          <div class="key-row"><kbd>SOURIS</kbd><span>Orienter la caméra après avoir cliqué sur la scène</span></div>
          <div class="key-row"><kbd>SHIFT</kbd><span>Courir</span></div>
          <div class="key-row"><kbd>ESPACE</kbd><span>Sauter</span></div>
          <div class="key-row"><kbd>E</kbd><span>Récupérer un fragment ou découvrir une zone proche</span></div>
          <div class="key-row"><kbd>ESC</kbd><span>Libérer la souris</span></div>
        </section>
      }

      <footer class="hud-footer">
        <span><i></i> WORLD ONLINE</span>
        <span>WASD / ZQSD <b>·</b> SHIFT RUN <b>·</b> SPACE JUMP <b>·</b> E INTERACT</span>
        <span>BUILT WITH ANGULAR + THREE.JS</span>
      </footer>
      <div class="crosshair" aria-hidden="true">+</div>
      <div class="touch-controls" [class.visible]="hasStarted" aria-label="Commandes tactiles">
        <span class="touch-camera-hint">GLISSER SUR LA SCÈNE · ORIENTER</span>
        <div class="touch-dpad">
          <button type="button" aria-label="Avancer" (pointerdown)="pressTouch('w', $event)" (pointerup)="releaseTouch('w', $event)" (pointercancel)="releaseTouch('w', $event)" (lostpointercapture)="releaseTouch('w', $event)">↑</button>
          <button type="button" aria-label="Aller à gauche" (pointerdown)="pressTouch('a', $event)" (pointerup)="releaseTouch('a', $event)" (pointercancel)="releaseTouch('a', $event)" (lostpointercapture)="releaseTouch('a', $event)">←</button>
          <button type="button" aria-label="Reculer" (pointerdown)="pressTouch('s', $event)" (pointerup)="releaseTouch('s', $event)" (pointercancel)="releaseTouch('s', $event)" (lostpointercapture)="releaseTouch('s', $event)">↓</button>
          <button type="button" aria-label="Aller à droite" (pointerdown)="pressTouch('d', $event)" (pointerup)="releaseTouch('d', $event)" (pointercancel)="releaseTouch('d', $event)" (lostpointercapture)="releaseTouch('d', $event)">→</button>
        </div>
        <div class="touch-actions">
          <button type="button" aria-label="Sauter" (pointerdown)="touchJump($event)">SAUT</button>
          <button type="button" aria-label="Interagir" (pointerdown)="touchInteract($event)">AGIR</button>
        </div>
      </div>
    </main>
  `,
  styles: [`
    :host { display:block; width:100%; height:100%; }
    .experience { position:relative; width:100%; height:100%; overflow:hidden; background:#07131f; isolation:isolate; }
    .scene { position:absolute; inset:0; width:100%; height:100%; display:block; outline:0; }
    .vignette { position:absolute; inset:0; pointer-events:none; background:linear-gradient(90deg,rgba(3,12,22,.86) 0%,rgba(3,12,22,.54) 31%,transparent 68%),linear-gradient(0deg,rgba(3,12,22,.72),transparent 25%,rgba(3,12,22,.18)); }
    .topbar { position:absolute; z-index:3; top:0; left:0; right:0; height:84px; padding:0 5vw; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,.09); background:rgba(5,16,27,.22); backdrop-filter:blur(14px); }
    .brand { display:flex; align-items:center; gap:13px; color:#f4f8fb; text-decoration:none; }
    .brand-mark { width:39px; height:39px; display:grid; place-items:center; border:1px solid rgba(102,228,220,.65); color:var(--cyan); font:700 12px 'Space Grotesk'; letter-spacing:-1px; }
    .brand-copy { font:600 11px 'Space Grotesk'; letter-spacing:2px; }.brand-copy b { color:var(--cyan); font-weight:600; }
    .top-status,.sound-button,.eyebrow,.intro-foot,.hud-footer,.zone-action { font:600 9px 'Space Grotesk'; letter-spacing:1.7px; }
    .top-status { color:#b6c5cf; display:flex; align-items:center; gap:10px; }.status-dot,.hud-footer i { width:6px; height:6px; border-radius:50%; background:var(--cyan); box-shadow:0 0 12px var(--cyan); }.status-divider { color:#59717e; }
    .sound-button { color:#e4edf1; border:1px solid rgba(255,255,255,.2); background:rgba(255,255,255,.04); padding:11px 15px; cursor:pointer; }
    .intro { position:absolute; z-index:2; left:9vw; top:50%; width:min(440px,42vw); transform:translateY(-42%); transition:opacity .5s,transform .5s; pointer-events:none; }
    .intro.compact { opacity:0; transform:translate(-25px,-42%); }.intro>* { pointer-events:auto; }
    .eyebrow { color:var(--cyan); display:flex; align-items:center; gap:10px; margin:0 0 20px; }.eyebrow span { width:22px; height:1px; background:var(--cyan); }
    h1,h2 { font-family:'Space Grotesk',sans-serif; letter-spacing:-.055em; }
    h1 { font-size:clamp(48px,6.3vw,88px); line-height:.98; font-weight:500; margin:0; }.intro h1 em { color:var(--cyan); font-style:normal; }
    .intro-copy { max-width:365px; color:#b4c3ce; font-size:14px; line-height:1.8; margin:24px 0 28px; }
    .primary-button { pointer-events:auto; border:0; background:var(--cyan); color:#06202a; padding:15px 20px; font:700 11px 'Space Grotesk'; letter-spacing:.8px; cursor:pointer; transition:transform .2s,box-shadow .2s; }.primary-button:hover { transform:translateY(-3px); box-shadow:0 12px 30px #66e4dc35; }.primary-button span { margin-left:28px; font-size:17px; }
    .intro-foot { color:#708491; margin-top:68px; font-size:8px; }.intro-foot span { color:var(--cyan); margin:0 9px; }
    .zone-nav { position:absolute; z-index:3; right:5vw; top:50%; transform:translateY(-50%); display:flex; flex-direction:column; gap:7px; width:178px; }
    .zone-nav button { display:flex; align-items:center; gap:13px; padding:12px 13px; color:#d5e0e5; border:1px solid transparent; background:rgba(4,17,28,.5); text-align:left; font:500 11px 'Space Grotesk'; cursor:pointer; backdrop-filter:blur(10px); transition:.2s; }.zone-nav button:hover,.zone-nav button.selected { border-color:#66e4dc70; background:rgba(9,39,48,.85); color:var(--cyan); }.nav-index { color:#6b8794; font-size:9px; }
    .zone-card,.help-panel { position:absolute; z-index:4; right:5vw; bottom:100px; width:min(340px,88vw); padding:25px; border:1px solid #66e4dc55; background:rgba(5,19,30,.9); backdrop-filter:blur(20px); opacity:0; transform:translateY(12px); pointer-events:none; transition:.25s; }.zone-card.visible,.help-panel { opacity:1; transform:none; pointer-events:auto; }.zone-card h2,.help-panel h2 { font-size:30px; margin:0 0 10px; }.zone-card>p:not(.eyebrow) { color:#aebfc8; font-size:13px; line-height:1.7; }.zone-action { color:var(--cyan); margin-top:24px; }.zone-action span { margin-left:12px; }
    .detail-list { display:grid; gap:9px; margin-top:20px; color:#b9c9d1; font-size:11px; line-height:1.5; }.detail-list b { color:#f2fbff; font-weight:600; }
    .skill-tags { display:flex; flex-wrap:wrap; gap:7px; margin-top:18px; }.skill-tags span { border:1px solid #66e4dc45; padding:6px 9px; color:#c9e8e7; font-size:10px; }
    .contact-actions { display:grid; gap:9px; margin-top:20px; }.contact-actions a { display:block; padding:11px 12px; border:1px solid #66e4dc55; color:var(--cyan); text-decoration:none; font:600 10px 'Space Grotesk'; letter-spacing:.5px; }.contact-actions a:hover { background:#66e4dc18; }
    .close-card { position:absolute; top:12px; right:14px; color:#c8d6dd; background:none; border:0; font-size:23px; cursor:pointer; }
    .help-panel { bottom:auto; top:100px; right:5vw; }.help-panel h2 { margin-bottom:22px; }.key-row { display:flex; align-items:center; gap:5px; margin:12px 0; color:#b6c5ce; font-size:11px; }.key-row kbd { min-width:25px; padding:6px 7px; text-align:center; border:1px solid #ffffff30; color:var(--cyan); font:600 9px 'Space Grotesk'; }.key-row span { margin-left:8px; line-height:1.5; }
    .hud-footer { position:absolute; z-index:3; bottom:0; left:0; right:0; height:54px; display:flex; align-items:center; justify-content:space-between; padding:0 5vw; border-top:1px solid rgba(255,255,255,.09); color:#8095a1; font-size:8px; background:rgba(5,16,27,.3); }.hud-footer span:first-child { display:flex; align-items:center; gap:9px; color:#b8c8d0; }.hud-footer b { color:var(--cyan); margin:0 7px; }
    .crosshair { position:absolute; z-index:1; top:50%; left:50%; color:#b8f5ee88; font-size:16px; pointer-events:none; opacity:.5; }
    .enter-zone-button { width:100%; margin-top:18px; padding:12px 14px; border:1px solid #66e4dc80; background:#66e4dc16; color:var(--cyan); text-align:left; font:600 10px 'Space Grotesk'; letter-spacing:.4px; cursor:pointer; }.enter-zone-button span { float:right; }
    .mission-panel { position:absolute; z-index:3; left:5vw; bottom:75px; width:260px; padding:15px 17px; border:1px solid #ffffff24; background:rgba(5,19,30,.76); backdrop-filter:blur(14px); color:#d5e0e5; }.mission-heading,.mission-collect { display:flex; justify-content:space-between; gap:10px; font:600 9px 'Space Grotesk'; letter-spacing:1px; }.mission-heading span { color:var(--cyan); }.mission-heading b,.mission-collect b { color:#f2d5a5; }.mission-panel p { margin:9px 0 10px; color:#b6c5ce; font-size:11px; }.mission-progress { height:3px; background:#ffffff20; }.mission-progress span { display:block; height:100%; background:var(--cyan); transition:width .25s; }.mission-collect { margin-top:12px; color:#9fb1ba; letter-spacing:.3px; }.mission-panel small { display:block; margin-top:9px; color:#8199a4; font-size:9px; line-height:1.45; }
    .interior-overlay { position:absolute; z-index:8; inset:0; display:grid; place-items:center; padding:24px; background:rgba(2,9,16,.78); backdrop-filter:blur(12px); }.interior-window { position:relative; width:min(680px,100%); max-height:85%; overflow:auto; padding:clamp(24px,5vw,48px); border:1px solid #66e4dc75; background:linear-gradient(145deg,rgba(13,40,52,.98),rgba(4,17,28,.98)); box-shadow:0 24px 90px #0009; }.interior-window h2 { margin:0; font-size:clamp(32px,5vw,52px); }.terminal-index { margin:0 0 12px; color:#e4c28e; font:600 9px 'Space Grotesk'; letter-spacing:1.5px; }.terminal-description { max-width:540px; color:#b6c5ce; font-size:13px; line-height:1.7; }.terminal-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(190px,1fr)); gap:10px; margin-top:25px; }.terminal-grid article { display:grid; gap:10px; padding:16px; border:1px solid #ffffff20; background:#ffffff08; }.terminal-grid article b { color:var(--cyan); font:600 10px 'Space Grotesk'; letter-spacing:1px; }.terminal-grid article small { color:#91a7b2; font-size:10px; line-height:1.55; }.terminal-note { margin-top:18px; color:#8199a4; font-size:10px; line-height:1.6; }.terminal-section-title { margin:25px 0 12px; color:#e7f2f4; font:600 13px 'Space Grotesk'; letter-spacing:.3px; }.terminal-grid article span,.terminal-grid article a { color:#c2d0d6; font-size:12px; line-height:1.6; text-decoration:none; }.terminal-grid article a:hover { color:var(--cyan); }.terminal-timeline { display:grid; gap:0; margin-top:22px; border-left:1px solid #66e4dc70; padding-left:20px; }.terminal-timeline p { display:grid; gap:5px; margin:0 0 17px; }.terminal-timeline b { color:var(--cyan); font:600 10px 'Space Grotesk'; }.terminal-timeline span { color:#c2d0d6; font-size:12px; }.terminal-footer { display:flex; align-items:center; justify-content:space-between; gap:15px; margin-top:30px; padding-top:18px; border-top:1px solid #ffffff20; color:#a9bac2; font:600 9px 'Space Grotesk'; letter-spacing:1px; }.terminal-footer button { padding:10px 14px; border:0; background:var(--cyan); color:#06202a; font-weight:700; cursor:pointer; }
    @media(max-width:760px) { .mission-panel { left:14px; bottom:122px; width:min(240px,calc(100vw - 28px)); }.interior-overlay { padding:12px; }.interior-window { max-height:90%; padding:24px 18px; }.topbar { height:68px; padding:0 20px; }.top-status { display:none; }.intro { left:24px; top:45%; width:calc(100% - 48px); }.intro h1 { font-size:clamp(48px,13vw,68px); }.intro-copy { max-width:310px; font-size:13px; }.intro-foot { margin-top:35px; }.zone-nav { right:14px; top:auto; bottom:70px; transform:none; width:auto; flex-direction:row; flex-wrap:wrap; justify-content:flex-end; max-width:230px; gap:4px; }.zone-nav button { padding:8px 9px; font-size:9px; gap:6px; }.nav-index { display:none; }.hud-footer { padding:0 18px; height:44px; font-size:7px; }.hud-footer span:last-child { display:none; }.zone-card { right:14px; bottom:130px; }.help-panel { top:80px; right:14px; }.vignette { background:linear-gradient(90deg,rgba(3,12,22,.82),rgba(3,12,22,.32) 75%),linear-gradient(0deg,rgba(3,12,22,.72),transparent 38%); } }
    @media(max-width:760px) {
      .zone-nav { top:78px; bottom:auto; max-width:210px; }
      .mission-panel { bottom:174px; width:min(220px,calc(100vw - 28px)); }
      .touch-controls { position:absolute; z-index:5; left:14px; right:14px; bottom:54px; display:flex; align-items:flex-end; justify-content:space-between; opacity:0; pointer-events:none; transition:opacity .2s; touch-action:none; }
      .touch-controls.visible { opacity:1; pointer-events:auto; }
      .touch-camera-hint { position:absolute; left:50%; bottom:calc(100% + 10px); transform:translateX(-50%); width:max-content; color:#d5e0e580; font:600 8px 'Space Grotesk'; letter-spacing:1px; pointer-events:none; }
      .touch-dpad { display:grid; grid-template-columns:repeat(3,44px); grid-template-rows:repeat(2,42px); gap:5px; }
      .touch-dpad button,.touch-actions button { border:1px solid #66e4dc75; border-radius:10px; background:rgba(5,19,30,.82); color:#e7f7f5; font:600 16px 'Space Grotesk'; backdrop-filter:blur(8px); touch-action:none; user-select:none; -webkit-user-select:none; }
      .touch-dpad button:first-child { grid-column:2; }
      .touch-dpad button:nth-child(2) { grid-column:1; grid-row:2; }
      .touch-dpad button:nth-child(3) { grid-column:2; grid-row:2; }
      .touch-dpad button:nth-child(4) { grid-column:3; grid-row:2; }
      .touch-actions { display:flex; gap:8px; }
      .touch-actions button { min-width:58px; min-height:48px; padding:0 10px; font-size:10px; letter-spacing:.6px; }
      .touch-actions button:last-child { background:rgba(102,228,220,.2); color:var(--cyan); }
    }
    @media(max-width:760px) { .scene { touch-action:none; } }
    @media(max-width:760px) and (max-height:520px) {
      .topbar { height:56px; }
      .zone-nav { top:62px; max-width:260px; }
      .mission-panel { bottom:126px; width:210px; padding:10px 12px; }
      .mission-panel p { margin:6px 0 7px; }
      .mission-collect { margin-top:8px; }
      .touch-controls { bottom:48px; }
      .touch-dpad { grid-template-columns:repeat(3,36px); grid-template-rows:repeat(2,34px); gap:4px; }
      .touch-actions button { min-width:50px; min-height:40px; }
      .hud-footer { height:38px; }
      .zone-card { bottom:92px; }
      .help-panel { top:64px; }
      .interior-window { max-height:calc(100dvh - 24px); padding:18px 16px; }
    }
    @media(max-width:760px) {
      .zone-card,.help-panel {
        max-height:calc(100dvh - 190px);
        overflow-y:auto;
        overscroll-behavior:contain;
        padding:20px;
      }
      .zone-card { bottom:calc(190px + env(safe-area-inset-bottom)); }
      .help-panel { top:calc(78px + env(safe-area-inset-top)); }
      .close-card,.zone-nav button,.sound-button,.primary-button,.enter-zone-button,.terminal-footer button {
        min-height:44px;
      }
      .touch-dpad button,.touch-actions button { min-width:44px; min-height:44px; }
      .touch-controls { bottom:calc(54px + env(safe-area-inset-bottom)); }
      .hud-footer { padding-bottom:env(safe-area-inset-bottom); }
      .interior-overlay { padding:calc(12px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom)); }
      .interior-window { max-height:calc(100dvh - 24px - env(safe-area-inset-top) - env(safe-area-inset-bottom)); overscroll-behavior:contain; }
    }
    @media(max-width:760px) and (max-height:520px) {
      .zone-card { bottom:calc(92px + env(safe-area-inset-bottom)); max-height:calc(100dvh - 150px); }
      .help-panel { max-height:calc(100dvh - 78px - env(safe-area-inset-top)); }
      .touch-controls { bottom:calc(48px + env(safe-area-inset-bottom)); }
      .interior-overlay { padding:8px; }
      .interior-window { max-height:calc(100dvh - 16px - env(safe-area-inset-top) - env(safe-area-inset-bottom)); }
    }
    @media(prefers-reduced-motion:reduce) { *,*::before,*::after { transition:none!important; } }
  `]
})
export class AppComponent implements AfterViewInit, OnDestroy {
  @ViewChild('sceneCanvas', { static: true }) private canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly zones: IslandZone[] = [
    { id: 'home', label: 'Headquarters', title: 'The Headquarters', description: 'Le point de départ de mon univers : développeur full-stack, curieux de technologie et passionné par la création de produits numériques.', position: new THREE.Vector3(0, 0, 0), color: 0x66e4dc },
    { id: 'projects', label: 'Projects Lab', title: 'Projects Lab', description: 'Découvrez les projets auxquels j’ai contribué : plateforme logistique, e-santé, applications mobiles, CRM et e-learning.', position: new THREE.Vector3(8, 0, -5), color: 0xf2bd75 },
    { id: 'tech', label: 'Tech Lab', title: 'Tech Laboratory', description: 'Angular, JavaScript, TypeScript, Java et Spring Boot : les technologies au cœur de mon environnement de développement.', position: new THREE.Vector3(-8, 0, -5), color: 0x82aaff },
    { id: 'journey', label: 'My Journey', title: 'Career Center', description: 'Retrouvez mes six expériences professionnelles et mes deux formations, avec les périodes et missions indiquées dans mon CV.', position: new THREE.Vector3(7, 0, 7), color: 0xd8a8ff },
    { id: 'contact', label: 'Contact Portal', title: 'Contact Portal', description: 'Contactez-moi par email ou téléphone, ou retrouvez-moi sur LinkedIn et GitHub.', position: new THREE.Vector3(-7, 0, 7), color: 0x66e4dc }
  ];

  activeZone: IslandZone | null = null;
  interiorZone: IslandZone | null = null;
  readonly visitedZones = new Set<ZoneId>();
  readonly collectedData = new Set<ZoneId>();
  interactionMessage = 'Approche-toi d’un fragment lumineux et appuie sur E.';
  hasStarted = false;
  showHelp = false;

  private renderer?: THREE.WebGLRenderer;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private player?: THREE.Group;
  private leftArm?: THREE.Group;
  private rightArm?: THREE.Group;
  private leftLeg?: THREE.Group;
  private rightLeg?: THREE.Group;
  private playerBody?: THREE.Mesh;
  private playerHead?: THREE.Group;
  private verticalVelocity = 0;
  private isGrounded = true;
  private walkClock = 0;
  private idleClock = 0;
  private landingPulse = 0;
  private animationFrame = 0;
  private readonly clock = new THREE.Clock();
  private readonly keys = new Set<string>();
  private yaw = 0;
  private cameraYaw = 0;
  private cameraPitch = 0.28;
  private cameraDistance = 8.5;
  private cameraDistanceTarget = 8.5;
  private cameraTransitionTime = 0;
  private readonly cameraLookAt = new THREE.Vector3(0, 3.2, 0);
  private resizeObserver?: ResizeObserver;
  private isTouchDevice = false;
  private lastRenderTime = 0;
  private cameraPointerId: number | null = null;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private readonly driftingClouds: THREE.Group[] = [];
  private readonly oceanRipples: THREE.Mesh[] = [];
  private readonly dataCores: DataCore[] = [];
  private readonly zoneReveals: ZoneReveal[] = [];
  private readonly onKeyDown = (event: KeyboardEvent): void => {
    // The terminal is modal: Escape closes it, while gameplay shortcuts stay disabled behind it.
    if (this.interiorZone) {
      if (event.key === 'Escape') {
        this.interiorZone = null;
        this.keys.clear();
      }
      return;
    }
    const target = event.target;
    if (target instanceof HTMLElement && target.closest('button, a, input, textarea, select, [contenteditable="true"]')) return;
    const key = event.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'z', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'shift'].includes(key)) event.preventDefault();
    this.keys.add(key);
    if (key === 'e' && !event.repeat) this.interact();
    if (key === ' ' && !event.repeat && this.isGrounded) { this.verticalVelocity = 7.2; this.isGrounded = false; }
    if (key === 'escape') document.exitPointerLock?.();
  };
  private readonly onKeyUp = (event: KeyboardEvent): void => { this.keys.delete(event.key.toLowerCase()); };
  private readonly onWindowBlur = (): void => { this.keys.clear(); this.cameraPointerId = null; };
  private readonly onVisibilityChange = (): void => {
    if (document.visibilityState !== 'visible') {
      this.keys.clear();
      this.cameraPointerId = null;
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = 0;
      return;
    }
    if (this.renderer && !this.animationFrame) {
      this.clock.start();
      this.animationFrame = requestAnimationFrame(this.animate);
    }
  };
  private readonly onMouseMove = (event: MouseEvent): void => {
    if (document.pointerLockElement !== this.canvasRef?.nativeElement) return;
    this.cameraYaw -= event.movementX * 0.0025;
    this.cameraPitch = THREE.MathUtils.clamp(this.cameraPitch + event.movementY * 0.0018, 0.08, 0.75);
  };

  onCanvasPointerDown(event: PointerEvent): void {
    if (!this.isTouchDevice || !this.hasStarted || this.interiorZone || event.pointerType === 'mouse') return;
    event.preventDefault();
    this.cameraPointerId = event.pointerId;
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
    this.canvasRef.nativeElement.setPointerCapture(event.pointerId);
  }

  onCanvasPointerMove(event: PointerEvent): void {
    if (this.cameraPointerId !== event.pointerId) return;
    event.preventDefault();
    const deltaX = event.clientX - this.lastPointerX;
    const deltaY = event.clientY - this.lastPointerY;
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
    this.cameraYaw -= deltaX * 0.006;
    this.cameraPitch = THREE.MathUtils.clamp(this.cameraPitch + deltaY * 0.0045, 0.08, 0.75);
  }

  onCanvasPointerUp(event: PointerEvent): void {
    if (this.cameraPointerId !== event.pointerId) return;
    this.cameraPointerId = null;
    const canvas = this.canvasRef.nativeElement;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  }

  ngAfterViewInit(): void {
    this.initScene();
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    window.addEventListener('mousemove', this.onMouseMove);
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.canvasRef.nativeElement);
    this.animate();
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animationFrame);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    window.removeEventListener('mousemove', this.onMouseMove);
    this.resizeObserver?.disconnect();
    this.renderer?.dispose();
    this.scene?.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      }
    });
  }

  startExploring(): void {
    this.hasStarted = true;
    this.canvasRef.nativeElement.focus();
    this.lockPointer();
  }

  lockPointer(): void {
    if (window.matchMedia('(pointer: fine)').matches) {
      this.canvasRef.nativeElement.requestPointerLock?.();
    }
  }

  pressTouch(key: string, event: PointerEvent): void {
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.keys.add(key);
  }

  releaseTouch(key: string, event: PointerEvent): void {
    this.keys.delete(key);
    const target = event.currentTarget as HTMLElement;
    if (target.hasPointerCapture?.(event.pointerId)) target.releasePointerCapture(event.pointerId);
  }

  touchJump(event: PointerEvent): void {
    event.preventDefault();
    if (this.isGrounded) {
      this.verticalVelocity = 7.2;
      this.isGrounded = false;
    }
  }

  touchInteract(event: PointerEvent): void {
    event.preventDefault();
    this.interact();
  }

  toggleHelp(): void { this.showHelp = !this.showHelp; }
  goHome(event: Event): void { event.preventDefault(); this.travelTo(this.zones[0]); }

  travelTo(zone: IslandZone): void {
    this.hasStarted = true;
    this.keys.clear();
    this.cameraTransitionTime = 1.45;
    this.cameraDistanceTarget = 6.9;
    this.playZoneReveal(zone);
    this.visitedZones.add(zone.id);
    this.interactionMessage = `${zone.label} visité. Explore le terminal et récupère son fragment lumineux.`;
    this.activeZone = zone;
    if (this.player) {
      this.player.position.set(zone.position.x + 2.2, 2.12, zone.position.z + 2.2);
      this.yaw = Math.atan2(zone.position.x - this.player.position.x, zone.position.z - this.player.position.z);
      this.player.rotation.y = this.yaw;
    }
  }

  enterZone(zone: IslandZone): void {
    this.hasStarted = true;
    this.activeZone = null;
    this.keys.clear();
    this.interiorZone = zone;
    this.playZoneReveal(zone);
    this.visitedZones.add(zone.id);
    this.interactionMessage = `${zone.label} exploré. Continue ta mission.`;
  }

  private playZoneReveal(zone: IslandZone): void {
    if (!this.scene) return;
    const group = new THREE.Group();
    group.position.set(zone.position.x, 2.48, zone.position.z);
    const rings: THREE.Mesh[] = [];
    const materials: THREE.MeshBasicMaterial[] = [];
    for (let i = 0; i < 3; i++) {
      const material = new THREE.MeshBasicMaterial({
        color: zone.color,
        transparent: true,
        opacity: 0.9 - i * 0.16,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05 + i * 0.24, 0.035, 8, 48), material);
      ring.rotation.x = i === 1 ? 0 : -Math.PI / 2;
      ring.rotation.y = i === 2 ? Math.PI / 3 : 0;
      group.add(ring);
      rings.push(ring);
      materials.push(material);
    }
    const light = new THREE.PointLight(zone.color, 3.2, 9);
    light.position.y = 1.6;
    group.add(light);
    this.scene.add(group);
    this.zoneReveals.push({ group, rings, materials, light, elapsed: 0 });
  }

  private discoverNearestZone(): void {
    if (!this.player) return;
    let nearest = this.zones[0];
    let distance = Number.POSITIVE_INFINITY;
    for (const zone of this.zones) {
      const current = this.player.position.distanceTo(zone.position);
      if (current < distance) { nearest = zone; distance = current; }
    }
    if (distance > 6.5) {
      this.interactionMessage = 'Aucune zone à portée. Approche-toi d’un bâtiment ou d’un fragment.';
      return;
    }
    this.playZoneReveal(nearest);
    this.visitedZones.add(nearest.id);
    this.activeZone = nearest;
    this.interactionMessage = `${nearest.label} découvert. Appuie sur « Ouvrir le terminal » pour explorer.`;
  }

  private interact(): void {
    if (!this.player) return;
    let nearestCore: DataCore | undefined;
    let nearestDistance = Number.POSITIVE_INFINITY;
    for (const core of this.dataCores) {
      if (this.collectedData.has(core.zoneId)) continue;
      const distance = this.player.position.distanceTo(core.position);
      if (distance < nearestDistance) { nearestCore = core; nearestDistance = distance; }
    }
    if (nearestCore && nearestDistance < 3.5) {
      this.collectedData.add(nearestCore.zoneId);
      this.scene?.remove(nearestCore.group);
      this.interactionMessage = `Fragment ${this.collectedData.size}/5 récupéré !`;
      if (this.collectedData.size === 5) this.interactionMessage = 'Mission secondaire terminée : tous les fragments sont récupérés !';
      return;
    }
    this.discoverNearestZone();
  }

  private createDataCores(): void {
    if (!this.scene) return;
    const crystalMaterial = new THREE.MeshStandardMaterial({ color: 0x8ffcf0, emissive: 0x26cbbb, emissiveIntensity: 1.8, metalness: 0.35, roughness: 0.2 });
    const ringMaterial = new THREE.MeshStandardMaterial({ color: 0xe9c58b, emissive: 0x8b5a24, emissiveIntensity: 0.55, metalness: 0.7, roughness: 0.28 });
    for (const zone of this.zones) {
      const group = new THREE.Group();
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), crystalMaterial);
      crystal.position.y = 0.72;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 8, 32), ringMaterial);
      ring.rotation.x = Math.PI / 2;
      const glow = new THREE.PointLight(0x66e4dc, 1.2, 4);
      glow.position.y = 0.7;
      group.add(crystal, ring, glow);
      const position = new THREE.Vector3(zone.position.x, 2.2, zone.position.z + 3.2);
      group.position.copy(position);
      this.scene.add(group);
      this.dataCores.push({ zoneId: zone.id, group, position: position.clone().add(new THREE.Vector3(0, 0.72, 0)) });
    }
  }

  private initScene(): void {
    const canvas = this.canvasRef.nativeElement;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x8ab9c5);
    this.scene.fog = new THREE.Fog(0x8ab9c5, 35, 95);

    this.camera = new THREE.PerspectiveCamera(55, 1, 0.1, 150);
    this.camera.position.set(0, 7, 12);

    this.isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !this.isTouchDevice,
        powerPreference: this.isTouchDevice ? 'low-power' : 'high-performance'
      });
    } catch (error) {
      console.error('WebGL is not available in this browser.', error);
      return;
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isTouchDevice ? 1.25 : 1.7));
    this.renderer.shadowMap.enabled = !this.isTouchDevice;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    const hemisphere = new THREE.HemisphereLight(0xdff8ff, 0x31515b, 2.1);
    this.scene.add(hemisphere);
    const sun = new THREE.DirectionalLight(0xffe0b0, 3.2);
    sun.position.set(-15, 25, 12);
    sun.castShadow = !this.isTouchDevice;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -25; sun.shadow.camera.right = 25;
    sun.shadow.camera.top = 25; sun.shadow.camera.bottom = -25;
    this.scene.add(sun);

    this.createOcean();
    this.createIsland();
    this.createZones();
    this.createEnvironmentDetails();
    this.createDataCores();
    this.createPlayer();
    this.resize();
  }

  private createOcean(): void {
    if (!this.scene) return;
    const geometry = new THREE.PlaneGeometry(200, 200, 80, 80);
    geometry.rotateX(-Math.PI / 2);
    const material = new THREE.MeshStandardMaterial({ color: 0x287b91, roughness: 0.32, metalness: 0.18, flatShading: true });
    const ocean = new THREE.Mesh(geometry, material);
    ocean.position.y = -4.8;
    ocean.receiveShadow = true;
    this.scene.add(ocean);

    const waterline = new THREE.Mesh(
      new THREE.CylinderGeometry(15.8, 13.2, 1.4, 9, 1, false),
      new THREE.MeshStandardMaterial({ color: 0x163d50, roughness: 0.8, flatShading: true })
    );
    waterline.position.y = -1.5;
    waterline.castShadow = true;
    this.scene.add(waterline);

    // Soft concentric wave rings add movement around the floating island without a costly water shader.
    for (let i = 0; i < 5; i++) {
      const material = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x9bece2 : 0x72cbd0,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const ripple = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 48), material);
      ripple.rotation.x = -Math.PI / 2;
      ripple.position.set(0, -3.92 + i * 0.012, 0);
      ripple.userData['phase'] = i / 5;
      ripple.scale.setScalar(15.8 + i * 0.72);
      this.scene.add(ripple);
      this.oceanRipples.push(ripple);
    }
  }

  private createIsland(): void {
    if (!this.scene) return;
    const rock = new THREE.Mesh(
      new THREE.ConeGeometry(15.6, 8.2, 12, 4),
      new THREE.MeshStandardMaterial({ color: 0x263e4c, roughness: 0.94, flatShading: true })
    );
    rock.position.y = -1.65;
    rock.castShadow = true;
    rock.receiveShadow = true;
    this.scene.add(rock);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(15.05, 15.05, 0.72, 48),
      new THREE.MeshStandardMaterial({ color: 0x315e50, roughness: 1 })
    );
    soil.position.y = 1.76;
    soil.receiveShadow = true;
    this.scene.add(soil);

    const grass = new THREE.Mesh(
      new THREE.CircleGeometry(15.02, 64),
      new THREE.MeshStandardMaterial({ color: 0x72a879, roughness: 1 })
    );
    grass.rotation.x = -Math.PI / 2;
    grass.position.y = 2.125;
    grass.receiveShadow = true;
    this.scene.add(grass);

    const pathMaterial = new THREE.MeshStandardMaterial({ color: 0xc5b995, roughness: 1 });
    const pathEdgeMaterial = new THREE.MeshStandardMaterial({ color: 0x3f7669, roughness: 1 });
    for (const zone of this.zones.slice(1)) {
      const length = Math.hypot(zone.position.x, zone.position.z) - 3.2;
      const path = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.055, length), pathMaterial);
      path.position.set(zone.position.x * 0.5, 2.17, zone.position.z * 0.5);
      path.rotation.y = Math.atan2(zone.position.x, zone.position.z);
      path.receiveShadow = true;
      this.scene.add(path);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.075, length + 0.12), pathEdgeMaterial);
      edge.position.copy(path.position);
      edge.position.y = 2.13;
      edge.rotation.y = path.rotation.y;
      edge.receiveShadow = true;
      this.scene.add(edge);
    }

    const plaza = new THREE.Mesh(
      new THREE.CircleGeometry(2.5, 48),
      new THREE.MeshStandardMaterial({ color: 0xd4c9a8, roughness: 1 })
    );
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.y = 2.17;
    this.scene.add(plaza);
    const plazaRing = new THREE.Mesh(
      new THREE.RingGeometry(2.55, 2.72, 64),
      new THREE.MeshStandardMaterial({ color: 0x4e9e98, metalness: 0.35, roughness: 0.5, side: THREE.DoubleSide })
    );
    plazaRing.rotation.x = -Math.PI / 2;
    plazaRing.position.y = 2.18;
    this.scene.add(plazaRing);

    for (let i = 0; i < 38; i++) {
      const angle = (i / 38) * Math.PI * 2;
      const radius = 11.4 + (i % 4) * 0.55;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      if (i % 3 === 0) {
        this.createTree(x, z, 0.82 + (i % 5) * 0.08);
      } else {
        const shrub = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.35 + (i % 3) * 0.1, 0),
          new THREE.MeshStandardMaterial({ color: i % 2 ? 0x397d5e : 0x548d63, roughness: 1, flatShading: true })
        );
        shrub.position.set(x, 2.38, z);
        shrub.scale.y = 0.65;
        shrub.castShadow = true;
        this.scene.add(shrub);
      }
    }

    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2;
      const stone = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.18 + (i % 3) * 0.08, 0),
        new THREE.MeshStandardMaterial({ color: 0x9aab9a, roughness: 1, flatShading: true })
      );
      stone.position.set(Math.cos(angle) * 8.5, 2.22, Math.sin(angle) * 8.5);
      stone.scale.y = 0.35;
      this.scene.add(stone);
    }
    this.createClouds();
  }

  private createTree(x: number, z: number, scale: number): void {
    if (!this.scene) return;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13 * scale, 0.2 * scale, 1.15 * scale, 7),
      new THREE.MeshStandardMaterial({ color: 0x684a38, roughness: 1 })
    );
    trunk.position.set(x, 2.125 + 0.57 * scale, z);
    trunk.castShadow = true;
    const foliageMaterial = new THREE.MeshStandardMaterial({ color: 0x286b55, roughness: 1, flatShading: true });
    const lower = new THREE.Mesh(new THREE.ConeGeometry(0.95 * scale, 1.55 * scale, 8), foliageMaterial);
    lower.position.set(x, 2.125 + 1.25 * scale, z);
    const middle = new THREE.Mesh(new THREE.ConeGeometry(0.72 * scale, 1.35 * scale, 8), foliageMaterial);
    middle.position.set(x, 2.125 + 2.05 * scale, z);
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.48 * scale, 1.1 * scale, 8), foliageMaterial);
    top.position.set(x, 2.125 + 2.75 * scale, z);
    lower.castShadow = middle.castShadow = top.castShadow = true;
    this.scene.add(trunk, lower, middle, top);
  }

  private createClouds(): void {
    if (!this.scene) return;
    const cloudMaterial = new THREE.MeshStandardMaterial({ color: 0xe7f4f2, roughness: 1, transparent: true, opacity: 0.82 });
    for (let i = 0; i < 9; i++) {
      const cloud = new THREE.Group();
      const x = Math.cos(i * 2.4) * (23 + (i % 3) * 3);
      const z = Math.sin(i * 2.4) * (20 + (i % 4) * 2);
      for (let j = 0; j < 4; j++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(1.15 + (j % 2) * 0.35, 10, 8), cloudMaterial);
        puff.position.set((j - 1.5) * 0.9, (j % 2) * 0.35, (j % 2) * 0.25);
        puff.scale.y = 0.55;
        cloud.add(puff);
      }
      cloud.position.set(x, 13 + (i % 3) * 2, z);
      this.scene.add(cloud);
      this.driftingClouds.push(cloud);
    }
  }

  private createEnvironmentDetails(): void {
    if (!this.scene) return;

    const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x294653, metalness: 0.62, roughness: 0.38 });
    const lampMaterial = new THREE.MeshStandardMaterial({ color: 0xbafbf0, emissive: 0x42d8c8, emissiveIntensity: 1.8, roughness: 0.25 });
    const stoneMaterial = new THREE.MeshStandardMaterial({ color: 0xb7b49b, roughness: 0.92, flatShading: true });
    const flowerMaterials = [
      new THREE.MeshStandardMaterial({ color: 0xe7b77c, roughness: 0.9, flatShading: true }),
      new THREE.MeshStandardMaterial({ color: 0xe6d6c1, roughness: 0.9, flatShading: true }),
      new THREE.MeshStandardMaterial({ color: 0x8c9fc4, roughness: 0.9, flatShading: true })
    ];

    // Warm path lights make each route readable at a glance.
    for (const zone of this.zones.slice(1)) {
      const direction = new THREE.Vector3(zone.position.x, 0, zone.position.z).normalize();
      const side = new THREE.Vector3(direction.z, 0, -direction.x);
      for (const distance of [4.6, 7.2]) {
        for (const sideSign of [-1, 1]) {
          const position = direction.clone().multiplyScalar(distance).add(side.clone().multiplyScalar(sideSign * 1.35));
          const lamp = new THREE.Group();
          const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.16, 8), poleMaterial);
          foot.position.y = 2.23;
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 1.55, 8), poleMaterial);
          stem.position.y = 3.03;
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), lampMaterial);
          cap.position.y = 3.86;
          const halo = new THREE.PointLight(zone.color, 0.65, 4.2);
          halo.position.y = 3.85;
          lamp.add(foot, stem, cap, halo);
          lamp.position.copy(position);
          lamp.traverse(object => { if (object instanceof THREE.Mesh) object.castShadow = true; });
          this.scene.add(lamp);
        }
      }
    }

    // A small gathering area around the central spawn point.
    const benchWood = new THREE.MeshStandardMaterial({ color: 0x755b43, roughness: 0.86 });
    const benchMetal = new THREE.MeshStandardMaterial({ color: 0x294653, metalness: 0.55, roughness: 0.42 });
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const bench = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.13, 0.42), benchWood);
      seat.position.y = 2.72;
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.55, 0.12), benchWood);
      back.position.set(0, 3.02, -0.16);
      const legs = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.48, 0.12), benchMetal);
      legs.position.set(0, 2.45, 0);
      bench.add(seat, back, legs);
      bench.position.set(Math.cos(angle) * 3.65, 0, Math.sin(angle) * 3.65);
      bench.rotation.y = -angle;
      bench.traverse(object => { if (object instanceof THREE.Mesh) { object.castShadow = true; object.receiveShadow = true; } });
      this.scene.add(bench);
    }

    // Low flower beds and stepping stones soften the geometric island edge.
    for (let i = 0; i < 30; i++) {
      const angle = (i / 30) * Math.PI * 2 + 0.08;
      const radius = 9.1 + (i % 3) * 0.42;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16 + (i % 2) * 0.05, 0), flowerMaterials[i % flowerMaterials.length]);
      flower.position.set(x, 2.42, z);
      flower.scale.y = 0.7;
      flower.castShadow = true;
      this.scene.add(flower);
      if (i % 2 === 0) {
        const pebble = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), stoneMaterial);
        pebble.position.set(x + 0.28, 2.22, z - 0.2);
        pebble.scale.set(1.25, 0.45, 0.8);
        this.scene.add(pebble);
      }
    }

    // Floating rock fragments add depth beneath the island silhouette.
    const rockMaterial = new THREE.MeshStandardMaterial({ color: 0x344e59, roughness: 0.96, flatShading: true });
    for (let i = 0; i < 11; i++) {
      const angle = (i / 11) * Math.PI * 2;
      const radius = 12.8 + (i % 3) * 1.1;
      const shard = new THREE.Mesh(new THREE.IcosahedronGeometry(0.65 + (i % 4) * 0.22, 0), rockMaterial);
      shard.position.set(Math.cos(angle) * radius, -3.25 - (i % 3) * 0.45, Math.sin(angle) * radius);
      shard.rotation.set(i * 0.37, angle, i * 0.21);
      shard.scale.set(1.1, 1.5 + (i % 2) * 0.3, 0.9);
      shard.castShadow = true;
      this.scene.add(shard);
    }
  }

  private createZones(): void {
    if (!this.scene) return;
    const materials = {
      dark: new THREE.MeshStandardMaterial({ color: 0x102a3b, roughness: 0.42, metalness: 0.28 }),
      glass: new THREE.MeshStandardMaterial({ color: 0x55c9c4, roughness: 0.22, metalness: 0.35, transparent: true, opacity: 0.72 }),
      light: new THREE.MeshStandardMaterial({ color: 0xdce9e5, roughness: 0.72 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xd6ad72, metalness: 0.55, roughness: 0.32 }),
      glow: new THREE.MeshStandardMaterial({ color: 0x66e4dc, emissive: 0x168f8b, emissiveIntensity: 0.55, roughness: 0.3 })
    };
    for (const zone of this.zones) {
      const group = new THREE.Group();
      const platform = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.9, 0.38, 32), materials.dark);
      platform.position.y = 2.34;
      platform.castShadow = true;
      platform.receiveShadow = true;
      group.add(platform);
      const trim = new THREE.Mesh(new THREE.TorusGeometry(2.48, 0.055, 8, 48), materials.glow);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = 2.56;
      group.add(trim);

      if (zone.id === 'home') {
        const base = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.28, 2.5), materials.dark);
        base.position.y = 2.66;
        const tower = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.35, 1.65), materials.glass);
        tower.position.y = 3.95;
        const roof = new THREE.Mesh(new THREE.ConeGeometry(1.45, 0.7, 4), materials.dark);
        roof.position.y = 5.48;
        roof.rotation.y = Math.PI / 4;
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.25, 8), materials.gold);
        mast.position.y = 6.45;
        group.add(base, tower, roof, mast);
      } else if (zone.id === 'projects') {
        const lab = new THREE.Mesh(new THREE.BoxGeometry(3, 1.65, 2.15), materials.dark);
        lab.position.y = 3.58;
        const glassFront = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.25, 0.08), materials.glass);
        glassFront.position.set(0, 3.65, 1.12);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 2.35), materials.gold);
        roof.position.y = 4.48;
        const sideWing = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.95, 1.1), materials.light);
        sideWing.position.set(1.75, 3.25, -0.15);
        group.add(lab, glassFront, roof, sideWing);
        for (let i = 0; i < 3; i++) {
          const window = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.65, 0.05), materials.glow);
          window.position.set(-0.75 + i * 0.75, 3.55, 1.18);
          group.add(window);
        }
      } else if (zone.id === 'tech') {
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 1.05, 2.9, 12), materials.dark);
        core.position.y = 4;
        for (let i = 0; i < 4; i++) {
          const rack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.65, 0.42), [materials.glow, materials.gold, materials.glass][i % 3]);
          const angle = (i / 4) * Math.PI * 2;
          rack.position.set(Math.cos(angle) * 1.35, 3.45, Math.sin(angle) * 1.35);
          group.add(rack);
        }
        const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.07, 1.65, 8), materials.gold);
        antenna.position.y = 6.25;
        const halo = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.045, 8, 40), materials.glow);
        halo.position.y = 5.05;
        halo.rotation.x = Math.PI / 2;
        group.add(core, antenna, halo);
      } else if (zone.id === 'journey') {
        const hall = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.65, 1.8), materials.light);
        hall.position.y = 3.58;
        const roof = new THREE.Mesh(new THREE.ConeGeometry(1.85, 0.8, 4), materials.dark);
        roof.position.y = 4.8;
        roof.rotation.y = Math.PI / 4;
        const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.12, 32), materials.gold);
        clock.rotation.x = Math.PI / 2;
        clock.position.set(0, 4.05, 0.98);
        const clockHand = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.38, 0.05), materials.dark);
        clockHand.position.set(0, 4.05, 1.06);
        group.add(hall, roof, clock, clockHand);
        for (let i = 0; i < 3; i++) {
          const milestone = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9 + i * 0.25, 10), materials.glow);
          milestone.position.set(-1.75 + i * 1.75, 2.98 + i * 0.12, -1.55);
          group.add(milestone);
        }
      } else {
        const portalBase = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.65, 0.28, 32), materials.dark);
        portalBase.position.y = 2.72;
        const portal = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.16, 16, 64), materials.glow);
        portal.position.set(0, 4.05, 0);
        const portalInner = new THREE.Mesh(new THREE.TorusGeometry(0.83, 0.035, 8, 48), materials.gold);
        portalInner.position.set(0, 4.05, 0.03);
        const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.5, 0.28), materials.light);
        leftPillar.position.set(-1.42, 3.85, 0);
        const rightPillar = leftPillar.clone();
        rightPillar.position.x = 1.42;
        group.add(portalBase, portal, portalInner, leftPillar, rightPillar);
      }

      // Four compact wayfinding pylons give each district a finished architectural base.
      const pylonMaterial = new THREE.MeshStandardMaterial({
        color: 0x294653, metalness: 0.58, roughness: 0.34
      });
      const pylonGlow = new THREE.MeshStandardMaterial({
        color: zone.color, emissive: zone.color, emissiveIntensity: 1.15,
        metalness: 0.25, roughness: 0.28
      });
      for (let i = 0; i < 4; i++) {
        const angle = Math.PI / 4 + i * Math.PI / 2;
        const x = Math.cos(angle) * 2.12;
        const z = Math.sin(angle) * 2.12;
        const pylon = new THREE.Group();
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.16, 8), pylonMaterial);
        foot.position.y = 2.62;
        const column = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 0.12), pylonMaterial);
        column.position.y = 2.91;
        const marker = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.09, 0.2), pylonGlow);
        marker.position.y = 3.18;
        pylon.add(foot, column, marker);
        pylon.position.set(x, 0, z);
        group.add(pylon);
      }

      // Thin luminous inlays visually connect the building to its circular platform.
      const inlayMaterial = new THREE.MeshStandardMaterial({
        color: zone.color, emissive: zone.color, emissiveIntensity: 0.7,
        roughness: 0.35, metalness: 0.35
      });
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.035, 0.075), inlayMaterial);
        inlay.position.set(Math.cos(angle) * 2.48, 2.56, Math.sin(angle) * 2.48);
        inlay.rotation.y = -angle;
        group.add(inlay);
      }

      const beacon = new THREE.PointLight(zone.color, 2.5, 7);
      beacon.position.y = 5.7;
      group.add(beacon);
      group.position.set(zone.position.x, 0, zone.position.z);
      group.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.castShadow = true;
          object.receiveShadow = true;
        }
      });
      this.scene.add(group);
    }
  }

  private createPlayer(): void {
    if (!this.scene) return;
    this.player = new THREE.Group();
    const suit = new THREE.MeshStandardMaterial({ color: 0x102b3a, roughness: 0.65 });
    const accent = new THREE.MeshStandardMaterial({ color: 0x66e4dc, emissive: 0x1b8c85, emissiveIntensity: 0.3 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.75, 4, 8), suit);
    body.position.y = 1.05;
    body.castShadow = true;
    this.playerBody = body;

    // Layered suit details give the explorer a clearer silhouette at a distance.
    const chestPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.43, 0.42, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x1b5360, metalness: 0.42, roughness: 0.38 })
    );
    chestPlate.position.set(0, 1.19, 0.345);
    const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.105, 0), accent);
    chestCore.position.set(0, 1.2, 0.425);
    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.385, 0.385, 0.12, 12),
      new THREE.MeshStandardMaterial({ color: 0xd6ad72, metalness: 0.68, roughness: 0.3 })
    );
    belt.position.y = 0.73;

    this.playerHead = new THREE.Group();
    this.playerHead.position.y = 1.83;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.29, 20, 16),
      new THREE.MeshStandardMaterial({ color: 0xb77d5e, roughness: 0.8 })
    );
    head.castShadow = true;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.105, 0.13), accent);
    visor.position.set(0, 0.035, 0.245);
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.292, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.42),
      new THREE.MeshStandardMaterial({ color: 0x17232b, roughness: 0.92 })
    );
    hair.position.y = 0.075;
    const earLeft = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), suit);
    const earRight = earLeft.clone();
    earLeft.position.set(-0.285, -0.015, 0);
    earRight.position.set(0.285, -0.015, 0);
    this.playerHead.add(head, visor, hair, earLeft, earRight);

    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.62, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x1b5360, metalness: 0.35, roughness: 0.48 })
    );
    pack.position.set(0, 1.1, -0.35);
    const packLight = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.035), accent);
    packLight.position.set(0, 1.18, -0.475);
    const shoulderMaterial = new THREE.MeshStandardMaterial({ color: 0x285365, metalness: 0.4, roughness: 0.42 });
    const shoulderLeft = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), shoulderMaterial);
    const shoulderRight = shoulderLeft.clone();
    shoulderLeft.scale.set(1.15, 0.72, 1);
    shoulderRight.scale.copy(shoulderLeft.scale);
    shoulderLeft.position.set(-0.43, 1.48, 0);
    shoulderRight.position.set(0.43, 1.48, 0);
    this.leftArm = new THREE.Group();
    this.rightArm = new THREE.Group();
    this.leftLeg = new THREE.Group();
    this.rightLeg = new THREE.Group();
    const limb = (length: number, radius: number, material: THREE.Material): THREE.Mesh => {
      const part = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 4, 8), material);
      part.position.y = -length * 0.38;
      part.castShadow = true;
      return part;
    };
    this.leftArm.position.set(-0.43, 1.48, 0);
    this.rightArm.position.set(0.43, 1.48, 0);
    this.leftArm.add(limb(0.48, 0.115, suit));
    this.rightArm.add(limb(0.48, 0.115, suit));
    const gloveMaterial = new THREE.MeshStandardMaterial({ color: 0xd6ad72, metalness: 0.32, roughness: 0.5 });
    const gloveLeft = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), gloveMaterial);
    const gloveRight = gloveLeft.clone();
    gloveLeft.position.set(0, -0.53, 0.015);
    gloveRight.position.copy(gloveLeft.position);
    this.leftArm.add(gloveLeft);
    this.rightArm.add(gloveRight);
    this.leftLeg.position.set(-0.17, 0.83, 0);
    this.rightLeg.position.set(0.17, 0.83, 0);
    this.leftLeg.add(limb(0.58, 0.14, suit));
    this.rightLeg.add(limb(0.58, 0.14, suit));
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.15, 0.42), accent);
    const secondBoot = boot.clone();
    boot.position.set(0, -0.68, 0.08);
    secondBoot.position.copy(boot.position);
    this.leftLeg.add(boot);
    this.rightLeg.add(secondBoot);
    this.player.add(this.leftArm, this.rightArm, this.leftLeg, this.rightLeg);
    this.player.add(body, this.playerHead, chestPlate, chestCore, belt, pack, packLight, shoulderLeft, shoulderRight);
    this.player.position.set(0, 2.12, 4);
    this.scene.add(this.player);
  }

  private resize(): void {
    if (!this.renderer || !this.camera) return;
    const { clientWidth, clientHeight } = this.canvasRef.nativeElement;
    if (!clientWidth || !clientHeight) return;
    this.renderer.setSize(clientWidth, clientHeight, false);
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();
  }

  private animate = (): void => {
    this.animationFrame = requestAnimationFrame(this.animate);
    const now = performance.now();
    if (this.isTouchDevice && now - this.lastRenderTime < 1000 / 30) return;
    this.lastRenderTime = now;
    const delta = Math.min(this.clock.getDelta(), 0.04);
    this.updatePlayer(delta);
    for (let i = this.zoneReveals.length - 1; i >= 0; i--) {
      const reveal = this.zoneReveals[i];
      reveal.elapsed += delta;
      const progress = Math.min(reveal.elapsed / 1.65, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      reveal.rings.forEach((ring, index) => {
        const spread = 1 + eased * (2.1 + index * 0.32);
        ring.scale.setScalar(spread);
        ring.rotation.z += delta * (index % 2 === 0 ? 0.8 : -0.65);
        reveal.materials[index].opacity = (1 - eased) * (0.9 - index * 0.16);
      });
      reveal.light.intensity = (1 - eased) * 3.2;
      reveal.light.distance = 9 + eased * 3;
      if (progress >= 1) {
        this.scene?.remove(reveal.group);
        reveal.rings.forEach(ring => ring.geometry.dispose());
        reveal.materials.forEach(material => material.dispose());
        this.zoneReveals.splice(i, 1);
      }
    }
    for (const ripple of this.oceanRipples) {
      const phase = (ripple.userData['phase'] + delta * 0.075) % 1;
      ripple.userData['phase'] = phase;
      const scale = 15.5 + phase * 7.5;
      ripple.scale.setScalar(scale);
      const material = ripple.material as THREE.MeshBasicMaterial;
      material.opacity = (1 - phase) * 0.22;
    }
    for (let i = 0; i < this.dataCores.length; i++) {
      const core = this.dataCores[i];
      if (!this.collectedData.has(core.zoneId)) {
        core.group.rotation.y += delta * 0.8;
        core.group.position.y = 2.2 + Math.sin(this.clock.elapsedTime * 1.8 + i) * 0.18;
      }
    }
    for (let i = 0; i < this.driftingClouds.length; i++) {
      const cloud = this.driftingClouds[i];
      cloud.position.x += delta * (0.12 + (i % 3) * 0.035);
      if (cloud.position.x > 34) cloud.position.x = -34;
    }
    if (this.camera && this.player) {
      if (this.cameraTransitionTime > 0) {
        this.cameraTransitionTime = Math.max(0, this.cameraTransitionTime - delta);
        if (this.cameraTransitionTime === 0) this.cameraDistanceTarget = 8.5;
      }
      this.cameraDistance = THREE.MathUtils.damp(this.cameraDistance, this.cameraDistanceTarget, 4.5, delta);
      const target = new THREE.Vector3(
        this.player.position.x - Math.sin(this.cameraYaw) * this.cameraDistance,
        this.player.position.y + 3.5 + this.cameraPitch * 5,
        this.player.position.z - Math.cos(this.cameraYaw) * this.cameraDistance
      );
      this.camera.position.lerp(target, 1 - Math.exp(-5.5 * delta));
      const lookTarget = new THREE.Vector3(this.player.position.x, this.player.position.y + 1.1, this.player.position.z);
      this.cameraLookAt.lerp(lookTarget, 1 - Math.exp(-7 * delta));
      this.camera.lookAt(this.cameraLookAt);
      const cinematicFov = this.cameraTransitionTime > 0 ? 51 : 55;
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, cinematicFov, 3.5, delta);
      this.camera.updateProjectionMatrix();
    }
    if (this.renderer && this.scene && this.camera) this.renderer.render(this.scene, this.camera);
  };

  private updatePlayer(delta: number): void {
    if (!this.player) return;
    const forward = this.keys.has('w') || this.keys.has('z') || this.keys.has('arrowup');
    const backward = this.keys.has('s') || this.keys.has('arrowdown');
    const left = this.keys.has('a') || this.keys.has('q') || this.keys.has('arrowleft');
    const right = this.keys.has('d') || this.keys.has('arrowright');
    const moving = forward || backward || left || right;
    const sprinting = this.keys.has('shift');
    const wasGrounded = this.isGrounded;
    const move = new THREE.Vector3(Number(right) - Number(left), 0, Number(backward) - Number(forward));

    if (move.lengthSq() > 0) {
      move.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), this.cameraYaw);
      this.player.position.addScaledVector(move, delta * (sprinting ? 8.2 : 5.1));
      this.yaw = Math.atan2(move.x, move.z);
      this.player.rotation.y = THREE.MathUtils.damp(this.player.rotation.y, this.yaw, 12, delta);
    }

    const radius = Math.hypot(this.player.position.x, this.player.position.z);
    if (radius > 12.35) {
      this.player.position.x *= 12.35 / radius;
      this.player.position.z *= 12.35 / radius;
    }

    this.verticalVelocity -= 18 * delta;
    this.player.position.y += this.verticalVelocity * delta;
    if (this.player.position.y <= 2.12) {
      this.player.position.y = 2.12;
      this.verticalVelocity = 0;
      this.isGrounded = true;
    } else {
      this.isGrounded = false;
    }

    if (!wasGrounded && this.isGrounded) this.landingPulse = 1;
    this.landingPulse = Math.max(0, this.landingPulse - delta * 3.8);

    if (!this.isGrounded) {
      // Air pose: arms open slightly and legs tuck in during the jump.
      if (this.leftArm) this.leftArm.rotation.x = THREE.MathUtils.damp(this.leftArm.rotation.x, -0.9, 9, delta);
      if (this.rightArm) this.rightArm.rotation.x = THREE.MathUtils.damp(this.rightArm.rotation.x, -0.9, 9, delta);
      if (this.leftArm) this.leftArm.rotation.z = THREE.MathUtils.damp(this.leftArm.rotation.z, -0.18, 8, delta);
      if (this.rightArm) this.rightArm.rotation.z = THREE.MathUtils.damp(this.rightArm.rotation.z, 0.18, 8, delta);
      if (this.leftLeg) this.leftLeg.rotation.x = THREE.MathUtils.damp(this.leftLeg.rotation.x, -0.32, 8, delta);
      if (this.rightLeg) this.rightLeg.rotation.x = THREE.MathUtils.damp(this.rightLeg.rotation.x, -0.32, 8, delta);
      if (this.playerBody) this.playerBody.position.y = THREE.MathUtils.damp(this.playerBody.position.y, 1.12, 8, delta);
      if (this.playerHead) this.playerHead.rotation.z = THREE.MathUtils.damp(this.playerHead.rotation.z, 0, 8, delta);
    } else if (moving) {
      this.walkClock += delta * (sprinting ? 13 : 8.5);
      const swing = Math.sin(this.walkClock) * (sprinting ? 0.72 : 0.48);
      if (this.playerBody) this.playerBody.position.y = 1.05 + Math.abs(Math.sin(this.walkClock * 2)) * (sprinting ? 0.075 : 0.045);
      if (this.playerHead) this.playerHead.rotation.z = Math.sin(this.walkClock) * 0.045;
      if (this.leftLeg) this.leftLeg.rotation.x = swing;
      if (this.rightLeg) this.rightLeg.rotation.x = -swing;
      if (this.leftArm) this.leftArm.rotation.x = -swing * 0.72;
      if (this.rightArm) this.rightArm.rotation.x = swing * 0.72;
      if (this.leftArm) this.leftArm.rotation.z = THREE.MathUtils.damp(this.leftArm.rotation.z, 0, 9, delta);
      if (this.rightArm) this.rightArm.rotation.z = THREE.MathUtils.damp(this.rightArm.rotation.z, 0, 9, delta);
    } else {
      // Quiet breathing and a gentle head/arm sway keep the explorer alive at rest.
      this.idleClock += delta;
      const breathe = Math.sin(this.idleClock * 2.1);
      if (this.playerBody) this.playerBody.position.y = 1.05 + breathe * 0.018;
      if (this.playerHead) this.playerHead.rotation.z = Math.sin(this.idleClock * 0.85) * 0.025;
      if (this.leftArm) this.leftArm.rotation.x = THREE.MathUtils.damp(this.leftArm.rotation.x, Math.sin(this.idleClock * 1.7) * 0.035, 5, delta);
      if (this.rightArm) this.rightArm.rotation.x = THREE.MathUtils.damp(this.rightArm.rotation.x, -Math.sin(this.idleClock * 1.7) * 0.035, 5, delta);
      if (this.leftArm) this.leftArm.rotation.z = THREE.MathUtils.damp(this.leftArm.rotation.z, 0, 8, delta);
      if (this.rightArm) this.rightArm.rotation.z = THREE.MathUtils.damp(this.rightArm.rotation.z, 0, 8, delta);
      if (this.leftLeg) this.leftLeg.rotation.x = THREE.MathUtils.damp(this.leftLeg.rotation.x, 0, 8, delta);
      if (this.rightLeg) this.rightLeg.rotation.x = THREE.MathUtils.damp(this.rightLeg.rotation.x, 0, 8, delta);
    }

    // A brief, subtle squash on contact sells the landing without a heavy effect.
    if (this.playerBody) {
      const squash = this.landingPulse * 0.075;
      this.playerBody.scale.set(1 + squash * 0.45, 1 - squash, 1 + squash * 0.45);
    }
  }
}
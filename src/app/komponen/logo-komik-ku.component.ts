import { Component, input } from '@angular/core';

/**
 * Logo vektor orisinal Komik-Ku bergaya bingkai panel manga dan stempel hanko Jepang.
 */
@Component({
  selector: 'app-logo-komik-ku',
  standalone: true,
  template: `
    <svg
      [attr.width]="ukuran()"
      [attr.height]="ukuran()"
      viewBox="0 0 240 240"
      aria-hidden="true"
      class="logo-svg"
    >
      <rect
        x="12"
        y="12"
        width="216"
        height="216"
        rx="14"
        fill="#F7F3EA"
        stroke="#171514"
        stroke-width="10"
      />
      <path d="M26 96 L214 68" stroke="#171514" stroke-width="7" stroke-linecap="square" />
      <path d="M138 80 L120 214" stroke="#171514" stroke-width="7" stroke-linecap="square" />
      <g stroke="#171514" stroke-width="3.5" stroke-linecap="round" opacity="0.85">
        <line x1="168" y1="30" x2="152" y2="58" />
        <line x1="186" y1="34" x2="174" y2="54" />
        <line x1="202" y1="42" x2="194" y2="54" />
      </g>
      <path
        d="M46 116 L46 196 M46 158 L96 116 M64 144 L102 196"
        fill="none"
        stroke="#171514"
        stroke-width="15"
        stroke-linecap="square"
        stroke-linejoin="miter"
      />
      <rect x="148" y="124" width="56" height="72" rx="6" fill="#C2272D" />
      <rect
        x="153"
        y="129"
        width="46"
        height="62"
        rx="3"
        fill="none"
        stroke="#F7F3EA"
        stroke-width="2.5"
      />
      <text
        x="176"
        y="172"
        text-anchor="middle"
        font-family="'Noto Serif JP', 'Yu Mincho', serif"
        font-weight="800"
        font-size="36"
        fill="#F7F3EA"
      >
        漫
      </text>
    </svg>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
      }
      .logo-svg {
        display: block;
      }
    `,
  ],
})
export class LogoKomikKuComponent {
  readonly ukuran = input<number>(40);
}

import { ChangeDetectionStrategy, ChangeDetectorRef, Component, HostListener } from '@angular/core';
import { CinemaDesktopComponent } from './desktop/desktop.component';
import { CinemaMobileComponent } from './mobile/mobile.component';

/**
 * Palco do portfólio. O layout foi desenhado em 1440×900 (computador) e
 * 390×844 (celular); aqui ele é escalado para caber na tela, e a largura ou
 * a altura que sobra é preenchida pelo palco, com o conteúdo centralizado.
 */
@Component({
  selector: 'app-cinema',
  imports: [CinemaDesktopComponent, CinemaMobileComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="stage" [style.width.px]="w" [style.height.px]="h" [style.transform]="'scale(' + k + ')'">
      <div class="col" [style.width.px]="cw" [style.left.px]="(w - cw) / 2">
        @if (mobile) { <app-cinema-mobile /> } @else { <app-cinema-desktop /> }
      </div>
    </div>
  `,
  styles: [`
    :host { position: fixed; inset: 0; overflow: hidden; background: #05070C; }
    .stage { position: absolute; left: 0; top: 0; transform-origin: 0 0; overflow: hidden; }
    .col { position: absolute; top: 0; height: 100%; }
  `],
})
export class CinemaComponent {
  mobile = false;
  k = 1;
  w = 1440;
  h = 900;
  /** Largura da coluna de conteúdo, centralizada no palco. */
  cw = 1440;

  constructor(private cdr: ChangeDetectorRef) {
    this.fit();
  }

  @HostListener('window:resize')
  fit(): void {
    const vw = window.innerWidth, vh = window.innerHeight;
    this.mobile = vw < 820 || vw / vh < 0.8;
    const [bw, bh] = this.mobile ? [390, 844] : [1440, 900];
    this.k = Math.min(vw / bw, vh / bh);
    this.w = vw / this.k;
    this.h = vh / this.k;
    this.cw = Math.min(this.w, this.mobile ? 460 : 1600);
    this.cdr.markForCheck();
  }
}

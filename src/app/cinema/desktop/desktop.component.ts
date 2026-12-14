import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, HostListener, OnDestroy } from '@angular/core';
import { Logic } from './desktop.logic';

@Component({
  selector: 'app-cinema-desktop',
  templateUrl: './desktop.component.html',
  styleUrl: './desktop.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display:block;width:100%;height:100%' },
})
export class CinemaDesktopComponent implements AfterViewInit, OnDestroy {
  private logic: any = new Logic({});
  v: any = this.logic.renderVals();

  constructor(private cdr: ChangeDetectorRef, private el: ElementRef<HTMLElement>) {
    this.logic.onChange = () => {
      this.v = this.logic.renderVals();
      this.cdr.markForCheck();
    };
  }

  ngAfterViewInit(): void {
    this.logic.componentDidMount();
  }

  ngOnDestroy(): void {
    this.logic.onChange = null;
    this.logic.componentWillUnmount();
  }

  /** Rolagem nas margens laterais da tela também troca de cena. */
  @HostListener('window:wheel', ['$event'])
  onWindowWheel(e: WheelEvent): void {
    if (!this.el.nativeElement.contains(e.target as Node)) this.v.wheel(e);
  }

  /** Setas, Page Up/Down e espaço também trocam de cena. */
  @HostListener('window:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    if (!this.logic.state.loaded) return;
    const next = ['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key);
    const prev = ['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key);
    if (!next && !prev) return;
    e.preventDefault();
    const cur = Math.round(Math.min(this.logic.N - 1, this.logic.ts));
    this.logic.to(Math.max(0, Math.min(this.logic.N - 1, cur + (next ? 1 : -1))), false);
  }
}

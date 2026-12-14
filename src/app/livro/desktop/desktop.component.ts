import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, HostListener, OnDestroy } from '@angular/core';
import { Logic } from './desktop.logic';

@Component({
  selector: 'app-livro-desktop',
  templateUrl: './desktop.component.html',
  styleUrl: './desktop.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display:block;width:100%;height:100%' },
})
export class LivroDesktopComponent implements AfterViewInit, OnDestroy {
  private logic: any = new Logic({});
  v: any = this.logic.renderVals();

  constructor(private cdr: ChangeDetectorRef) {
    this.logic.onChange = () => {
      this.v = this.logic.renderVals();
      this.cdr.markForCheck();
    };
  }

  ngAfterViewInit(): void {
    if (this.logic.componentDidMount) this.logic.componentDidMount();
  }

  ngOnDestroy(): void {
    this.logic.onChange = null;
    if (this.logic.componentWillUnmount) this.logic.componentWillUnmount();
  }

  /** Setas e Page Up/Down viram a página. */
  @HostListener('window:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    const next = ['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key);
    const prev = ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key);
    if (!next && !prev) return;
    e.preventDefault();
    const cur = this.logic.state.c ?? this.logic.state.i ?? 0;
    this.logic.go(cur + (next ? 1 : -1));
  }
}

/**
 * Base mínima para a lógica das cenas: guarda o estado e avisa o
 * componente Angular sempre que ele muda.
 */
export class DCLogic {
  props: any;
  state: any = {};
  onChange: (() => void) | null = null;

  constructor(props: any) {
    this.props = props;
  }

  setState(patch: any): void {
    this.state = { ...this.state, ...patch };
    if (this.onChange) this.onChange();
  }
}

import { Directive, ElementRef, Input, OnInit, inject } from '@angular/core';

let nextTargetUid = 1;

/**
 * Marks any button, link, keyboard key, or interactive control as dwell-selectable.
 * Usage: <button appGazeTarget gazeTargetId="nav-workspace">Workspace</button>
 */
@Directive({
  selector: '[appGazeTarget]',
  standalone: true,
})
export class GazeTargetDirective implements OnInit {
  private readonly elRef = inject(ElementRef<HTMLElement>);

  @Input() gazeTargetId = '';

  ngOnInit(): void {
    const el = this.elRef.nativeElement;
    const id = this.gazeTargetId || `gaze-target-${nextTargetUid++}`;
    el.setAttribute('data-gaze-target', 'true');
    el.setAttribute('data-gaze-target-id', id);
  }
}

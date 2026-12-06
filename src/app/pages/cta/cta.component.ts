import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Terminal } from 'lucide-angular';
// HazAI desativada: descomente para reativar o chat
// import { Brain } from 'lucide-angular';
// import { ChatService } from '../../service/chat.service';

@Component({
  selector: 'app-cta',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './cta.component.html',
  styleUrl: './cta.component.scss'
})
export class CtaComponent {

  readonly terminal = Terminal;
  // HazAI desativada: descomente para reativar o chat
  // readonly brain = Brain;
  //
  // constructor(
  //   private chatService: ChatService
  // ) { }
  //
  // openChat() {
  //   this.chatService.isChatOpen.set(true);
  // }
}

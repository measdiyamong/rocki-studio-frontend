import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, FormsModule],
  templateUrl: './footer.html',
  styleUrl: './footer.css'
})
export class Footer {
  email = '';
  subscribed = false;

  subscribe(event: Event): void {
    event.preventDefault();
    if (!this.email.trim()) {
      return;
    }
    this.subscribed = true;
    this.email = '';
  }
}

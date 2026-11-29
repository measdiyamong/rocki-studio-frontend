import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-order-complete',
  imports: [RouterLink],
  templateUrl: './order-complete.html',
  styleUrl: './order-complete.css'
})
export class OrderComplete {
  private readonly route = inject(ActivatedRoute);
  readonly orderId = this.route.snapshot.paramMap.get('id') ?? '';
}

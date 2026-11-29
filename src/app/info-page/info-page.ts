import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

interface InfoSection {
  heading: string;
  body: string;
  linkText?: string;
  linkUrl?: string;
}

interface InfoPageContent {
  eyebrow: string;
  title: string;
  intro: string;
  sections: InfoSection[];
}

const pageContent: Record<string, InfoPageContent> = {
  contact: {
    eyebrow: 'We are here to help',
    title: 'Contact',
    intro: 'Questions about an order or a piece? Send us a note and include your order number when you have one.',
    sections: [
      {
        heading: 'Customer care',
        body: 'Our team can help with order status, sizing, product details, and returns.',
        linkText: 'Email customer care',
        linkUrl: 'mailto:support@rockie.com'
      },
      {
        heading: 'Order questions',
        body: 'Include the email address used at checkout and your order number so we can find your purchase.'
      }
    ]
  },
  about: {
    eyebrow: 'Independent streetwear',
    title: 'About Rockie',
    intro: 'Rockie is for people who use what they wear to say something of their own.',
    sections: [
      {
        heading: 'A point of view',
        body: 'We bring together everyday essentials and expressive streetwear, chosen for comfort, character, and the way each piece works in real life.'
      },
      {
        heading: 'Wear it your way',
        body: 'Our collections are made to be mixed, repeated, and made personal. No uniform required.'
      }
    ]
  },
  faq: {
    eyebrow: 'The useful details',
    title: 'Frequently asked questions',
    intro: 'A few quick answers about shopping with Rockie.',
    sections: [
      {
        heading: 'How do I place an order?',
        body: 'Choose a piece from the collection, add it to your cart, and continue to checkout to review your order.'
      },
      {
        heading: 'Can I change an order?',
        body: 'Contact customer care as soon as possible with your order number. Changes depend on whether the order has been processed.'
      },
      {
        heading: 'Where can I find sizing details?',
        body: 'Check the product description on the item page. Contact customer care if you need help choosing a size.'
      },
      {
        heading: 'How do returns work?',
        body: 'Eligible items can be returned within 30 days. See the Returns page for the current return guidance.'
      }
    ]
  },
  returns: {
    eyebrow: 'No stress, just style',
    title: 'Returns',
    intro: 'If a piece is not right for you, contact customer care within 30 days of receiving your order.',
    sections: [
      {
        heading: 'Before sending an item back',
        body: 'Keep the item unworn and in its original condition. Include your order number when you contact us to start a return.'
      },
      {
        heading: 'Need help?',
        body: 'Our customer care team can confirm eligibility and explain the next steps for your order.',
        linkText: 'Email customer care',
        linkUrl: 'mailto:support@rockie.com'
      }
    ]
  }
};

@Component({
  selector: 'app-info-page',
  imports: [RouterLink],
  templateUrl: './info-page.html',
  styleUrl: './info-page.css'
})
export class InfoPage {
  content: InfoPageContent = pageContent['about'];

  constructor(route: ActivatedRoute) {
    route.data.subscribe(data => {
      const page = String(data['page'] ?? 'about');
      this.content = pageContent[page] ?? pageContent['about'];
    });
  }
}

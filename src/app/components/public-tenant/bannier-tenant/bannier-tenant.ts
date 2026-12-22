import {
  ChangeDetectionStrategy,
  Component,
  signal,
} from '@angular/core';

import { NgIcon, provideIcons } from '@ng-icons/core';

import {
  lucideLayoutGrid,
  lucideChevronRight,
  lucideChevronLeft,
  lucideChevronDown,
  lucideShirt,
  lucideSmartphone,
  lucideHouse,
  lucideSparkles,
  lucideWrench,
  lucideCar,
  lucideShoppingBasket,
  lucideArrowRight,
  lucideLaptop,
  lucideWatch,
  lucideHeadphones,
} from '@ng-icons/lucide';

import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-bannier-tenant',
  standalone: true,
  imports: [
    NgIcon,
    HlmButtonImports,
  ],
  providers: [
    provideIcons({
      lucideLayoutGrid,
      lucideChevronRight,
      lucideChevronLeft,
      lucideChevronDown,
      lucideShirt,
      lucideSmartphone,
      lucideHouse,
      lucideSparkles,
      lucideWrench,
      lucideCar,
      lucideShoppingBasket,
      lucideArrowRight,
      lucideLaptop,
      lucideWatch,
      lucideHeadphones,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bannier-tenant.html',
  styleUrl: './bannier-tenant.css',
})
export class BannierTenantComponent {

  readonly activeSlide = signal(0);

  readonly categories = [
    { name: 'Fashion & Clothing', icon: 'lucideShirt' },
    { name: 'Electronics', icon: 'lucideSmartphone' },
    { name: 'Home & Living', icon: 'lucideHouse' },
    { name: 'Beauty & Care', icon: 'lucideSparkles' },
    { name: 'Tools & Equipment', icon: 'lucideWrench' },
    { name: 'Automotive', icon: 'lucideCar' },
    { name: 'Food & Grocery', icon: 'lucideShoppingBasket' },
  ];

  readonly slides = [
    {
      eyebrow: 'YETU MARKETPLACE',
      title: 'Discover products that move your business',
      description:
        'Explore quality products, discover new trends and find everything your business needs.',
      action: 'Explore products',
      image: 'assets/images/banner/banner-1.jpg',
    },
    {
      eyebrow: 'NEW ARRIVALS',
      title: 'Discover the latest collections',
      description:
        'Find exciting products and discover new opportunities for your shopping experience.',
      action: 'Discover now',
      image: 'assets/images/banner/banner-2.jpg',
    },
    {
      eyebrow: 'SPECIAL OFFERS',
      title: 'Great products. Better opportunities.',
      description:
        'Explore featured products and special offers available in our marketplace.',
      action: 'Shop now',
      image: 'assets/images/banner/banner-3.jpg',
    },
  ];

  nextSlide(): void {
    this.activeSlide.update(
      (index) => (index + 1) % this.slides.length,
    );
  }

  previousSlide(): void {
    this.activeSlide.update(
      (index) =>
        (index - 1 + this.slides.length) % this.slides.length,
    );
  }

  goToSlide(index: number): void {
    this.activeSlide.set(index);
  }

  openCategory(category: string): void {
    console.log('Category:', category);
  }

  exploreProducts(): void {
    console.log('Explore products');
  }

}
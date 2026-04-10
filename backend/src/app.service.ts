import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './users/user.entity';
import { Product } from './products/product.entity';

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Toys'];

@Injectable()
export class AppService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AppService.name);

  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
  ) {}

  async onApplicationBootstrap() {
    await this.seedUsers();
    await this.seedProducts();
  }

  private async seedUsers() {
    const count = await this.userRepo.count();
    if (count > 0) return;
    const hashed = await bcrypt.hash('Password123!', 12);
    await this.userRepo.save({ email: 'demo@example.com', password: hashed });
    this.logger.log('Seeded demo user → demo@example.com / Password123!');
  }

  private async seedProducts() {
    const count = await this.productRepo.count();
    if (count > 0) return;

    const products = Array.from({ length: 200 }, (_, i) => ({
      name: `${CATEGORIES[i % CATEGORIES.length]} Item ${i + 1}`,
      description:
        'A high-quality product that delivers exceptional value. Perfect for everyday use with outstanding features and reliable performance.',
      price: parseFloat((Math.random() * 495 + 5).toFixed(2)),
      imageUrl: `https://picsum.photos/seed/${i + 1}/400/300`,
      category: CATEGORIES[i % CATEGORIES.length],
      stock: Math.floor(Math.random() * 100),
    }));

    await this.productRepo.save(products);
    this.logger.log(`Seeded ${products.length} products`);
  }
}

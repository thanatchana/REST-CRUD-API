import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateMenuDto } from './dto/create-menu.dto.js';
import { UpdateMenuDto } from './dto/update-menu.dto.js';
import { MenuCategory } from './menus.data.js';
import { MenusService } from './menus.service.js';

const MAX_LIMIT = 50;
const ALLOWED_CATEGORIES: MenuCategory[] = ['rice', 'noodle', 'drink', 'dessert'];

@Controller({ path: 'menus', version: '1' })
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Get()
  findAll(
    @Query('shop') shop?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    let maxPriceNumber: number | undefined;
    if (maxPrice !== undefined) {
      if (maxPrice.trim() === '' || Number.isNaN(Number(maxPrice))) {
        throw new BadRequestException('maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป');
      }
      maxPriceNumber = Number(maxPrice);
      if (!Number.isInteger(maxPriceNumber) || maxPriceNumber < 0) {
        throw new BadRequestException('maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป');
      }
    }

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    }

    if (
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > MAX_LIMIT
    ) {
      throw new BadRequestException(
        `limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง ${MAX_LIMIT}`,
      );
    }

    return this.menusService.findAll(shop, maxPriceNumber, pageNumber, limitNumber);
  }

  @Get('search')
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }
    return { data: this.menusService.search(q) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.menusService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateMenuDto) {
    this.validateFields(dto, true);
    return this.menusService.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMenuDto) {
    this.validateFields(dto, false);
    return this.menusService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.menusService.remove(id);
  }

  private validateFields(dto: Partial<CreateMenuDto>, isCreate: boolean) {
    if (isCreate || dto.name !== undefined) {
      if (
        typeof dto.name !== 'string' ||
        dto.name.trim().length < 1 ||
        dto.name.trim().length > 120
      ) {
        throw new BadRequestException('name ต้องเป็นข้อความยาว 1 ถึง 120 อักขระ');
      }
    }

    if (isCreate || dto.shop !== undefined) {
      if (
        typeof dto.shop !== 'string' ||
        dto.shop.trim().length < 1 ||
        dto.shop.trim().length > 60
      ) {
        throw new BadRequestException('shop ต้องเป็นข้อความยาว 1 ถึง 60 อักขระ');
      }
    }

    if (isCreate || dto.category !== undefined) {
      if (!ALLOWED_CATEGORIES.includes(dto.category as MenuCategory)) {
        throw new BadRequestException(
          `category ต้องเป็นหนึ่งใน: ${ALLOWED_CATEGORIES.join(', ')}`,
        );
      }
    }

    if (isCreate || dto.price !== undefined) {
      if (
        typeof dto.price !== 'number' ||
        !Number.isInteger(dto.price) ||
        dto.price < 10 ||
        dto.price > 500
      ) {
        throw new BadRequestException('price ต้องเป็นจำนวนเต็มตั้งแต่ 10 ถึง 500');
      }
    }

    if (isCreate || dto.spicyLevel !== undefined) {
      if (
        typeof dto.spicyLevel !== 'number' ||
        !Number.isInteger(dto.spicyLevel) ||
        dto.spicyLevel < 0 ||
        dto.spicyLevel > 5
      ) {
        throw new BadRequestException('spicyLevel ต้องเป็นจำนวนเต็มตั้งแต่ 0 ถึง 5');
      }
    }
  }
}
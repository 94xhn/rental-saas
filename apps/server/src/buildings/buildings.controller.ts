import { Body, Controller, Get, Post } from '@nestjs/common';
import { IsOptional, IsString } from 'class-validator';
import { BuildingsService } from './buildings.service';

class CreateBuildingDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  address?: string;
}

@Controller('buildings')
export class BuildingsController {
  constructor(private readonly buildings: BuildingsService) {}

  @Post()
  create(@Body() dto: CreateBuildingDto) {
    return this.buildings.create(dto);
  }

  @Get()
  findAll() {
    return this.buildings.findAll();
  }
}

import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';

import {
  ApiTags,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNoContentResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiConflictResponse,
} from '@nestjs/swagger';

import { HallsService } from './halls.service';
import { CreateHallDto } from './dto/create-hall.dto';

@ApiTags('Halls')
@Controller('halls')
export class HallsController {
  constructor(
    private readonly hallsService: HallsService,
  ) {}

  @Post()
  @ApiCreatedResponse({ description: 'Зал успішно створено' })
  @ApiBadRequestResponse({
    description: 'Некоректні дані залу',
  })
  @ApiConflictResponse({
    description: 'Зал із такою назвою вже існує',
  })
  create(@Body() dto: CreateHallDto) {
    return this.hallsService.create(dto);
  }

  @Get()
  @ApiOkResponse({ description: 'Список залів' })
  findAll() {
    return this.hallsService.findAll();
  }

  @Get(':id')
  @ApiOkResponse({
    description: 'Зал із переліком усіх місць',
  })
  @ApiBadRequestResponse({
    description: 'Некоректний MongoDB ObjectId',
  })
  @ApiNotFoundResponse({
    description: 'Зал не знайдено',
  })
  findOneWithSeats(@Param('id') id: string) {
    return this.hallsService.findOneWithSeats(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({
    description: 'Зал успішно видалено',
  })
  @ApiBadRequestResponse({
    description: 'Некоректний MongoDB ObjectId',
  })
  @ApiNotFoundResponse({
    description: 'Зал не знайдено',
  })
  @ApiConflictResponse({
    description: 'Зал використовується в сеансах',
  })
  remove(@Param('id') id: string) {
    return this.hallsService.remove(id);
  }
}
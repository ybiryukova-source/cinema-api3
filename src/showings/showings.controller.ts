import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
} from '@nestjs/common';

import {
  ApiTags,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';

import { ShowingsService } from './showings.service';
import { CreateShowingDto } from './dto/create-showing.dto';
import { FindShowingsQueryDto } from './dto/find-showings-query.dto';
import { ShowingsPageDto } from './dto/showings-page.dto';

@ApiTags('Showings')
@Controller('showings')
export class ShowingsController {
  constructor(
    private readonly showingsService: ShowingsService,
  ) {}

  @Post()
  @ApiCreatedResponse({ description: 'Сеанс створено' })
  @ApiBadRequestResponse({
    description: 'Некоректні дані, фільм або зал не знайдено',
  })
  create(@Body() dto: CreateShowingDto) {
    return this.showingsService.create(dto);
  }

  @Get()
  @ApiOkResponse({ type: ShowingsPageDto })
  @ApiBadRequestResponse({
    description: 'Некоректні параметри фільтрації',
  })
  findAll(@Query() query: FindShowingsQueryDto) {
    return this.showingsService.findAll(query);
  }

  @Get(':id/seats')
  @ApiOkResponse({
    description: 'Список місць із позначенням заброньованих',
  })
  @ApiBadRequestResponse({
    description: 'Некоректний MongoDB ObjectId',
  })
  @ApiNotFoundResponse({ description: 'Сеанс не знайдено' })
  getSeats(@Param('id') id: string) {
    return this.showingsService.getSeats(id);
  }

  @Get(':id')
  @ApiOkResponse({ description: 'Інформація про сеанс' })
  @ApiBadRequestResponse({
    description: 'Некоректний MongoDB ObjectId',
  })
  @ApiNotFoundResponse({ description: 'Сеанс не знайдено' })
  findOne(@Param('id') id: string) {
    return this.showingsService.findOne(id);
  }
}
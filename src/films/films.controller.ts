import {
  Controller,
  Get,
  Post,
  Patch,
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

import { FilmsService } from './films.service';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { Film } from './schemas/film.schema';

@ApiTags('Films')
@Controller('films')
export class FilmsController {
  constructor(
    private readonly filmsService: FilmsService,
  ) {}

  @Post()
  @ApiCreatedResponse({ description: 'Фільм створено' })
  @ApiBadRequestResponse({ description: 'Некоректні дані фільму' })
  create(@Body() dto: CreateFilmDto) {
    return this.filmsService.create(dto);
  }

  @Get()
  @ApiOkResponse({ description: 'Список фільмів отримано' })
  findAll() {
    return this.filmsService.findAll();
  }

  @Get(':id')
  @ApiOkResponse({ type: Film })
  @ApiBadRequestResponse({ description: 'Некоректний MongoDB ObjectId' })
  @ApiNotFoundResponse({ description: 'Фільм не знайдено' })
  findOne(@Param('id') id: string) {
    return this.filmsService.findOne(id);
  }

  @Patch(':id')
  @ApiOkResponse({ description: 'Фільм оновлено' })
  @ApiBadRequestResponse({
    description: 'Некоректний ObjectId або дані для оновлення',
  })
  @ApiNotFoundResponse({ description: 'Фільм не знайдено' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateFilmDto,
  ) {
    return this.filmsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Фільм видалено' })
  @ApiBadRequestResponse({ description: 'Некоректний MongoDB ObjectId' })
  @ApiNotFoundResponse({ description: 'Фільм не знайдено' })
  @ApiConflictResponse({
    description: 'Фільм використовується в сеансах',
  })
  remove(@Param('id') id: string) {
    return this.filmsService.remove(id);
  }
}
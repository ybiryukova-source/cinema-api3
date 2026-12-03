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
  ApiParam,
} from '@nestjs/swagger';

import { FilmsService } from './films.service';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { FilmResponseDto } from './dto/film-response.dto';

@ApiTags('Films')
@Controller('films')
export class FilmsController {
  constructor(
    private readonly filmsService: FilmsService,
  ) {}

  @Post()
  @ApiCreatedResponse({
    description: 'Фільм створено',
    type: FilmResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Некоректні дані фільму',
  })
  create(@Body() dto: CreateFilmDto) {
    return this.filmsService.create(dto);
  }

  @Get()
  @ApiOkResponse({
    description: 'Список фільмів отримано',
    type: FilmResponseDto,
    isArray: true,
  })
  findAll() {
    return this.filmsService.findAll();
  }

  @Get(':id')
  @ApiParam({
    name: 'id',
    required: true,
    description: 'MongoDB ObjectId фільму (24 шістнадцяткові символи)',
    schema: {
      type: 'string',
      format: 'objectid',
      pattern: '^[0-9a-fA-F]{24}$',
      example: '674f1a2b3c4d5e6f78901234',
    },
  })
  @ApiOkResponse({
    description: 'Інформація про фільм',
    type: FilmResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Некоректний MongoDB ObjectId',
  })
  @ApiNotFoundResponse({
    description: 'Фільм не знайдено',
  })
  findOne(@Param('id') id: string) {
    return this.filmsService.findOne(id);
  }

  @Patch(':id')
  @ApiParam({
    name: 'id',
    required: true,
    description: 'MongoDB ObjectId фільму (24 шістнадцяткові символи)',
    schema: {
      type: 'string',
      format: 'objectid',
      pattern: '^[0-9a-fA-F]{24}$',
      example: '674f1a2b3c4d5e6f78901234',
    },
  })
  @ApiOkResponse({
    description: 'Фільм оновлено',
    type: FilmResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Некоректний ObjectId або дані для оновлення',
  })
  @ApiNotFoundResponse({
    description: 'Фільм не знайдено',
  })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateFilmDto,
  ) {
    return this.filmsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiParam({
    name: 'id',
    required: true,
    description: 'MongoDB ObjectId фільму (24 шістнадцяткові символи)',
    schema: {
      type: 'string',
      format: 'objectid',
      pattern: '^[0-9a-fA-F]{24}$',
      example: '674f1a2b3c4d5e6f78901234',
    },
  })
  @ApiNoContentResponse({
    description: 'Фільм видалено',
  })
  @ApiBadRequestResponse({
    description: 'Некоректний MongoDB ObjectId',
  })
  @ApiNotFoundResponse({
    description: 'Фільм не знайдено',
  })
  @ApiConflictResponse({
    description: 'Фільм використовується в сеансах',
  })
  remove(@Param('id') id: string) {
    return this.filmsService.remove(id);
  }
}
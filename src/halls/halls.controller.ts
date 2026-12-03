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
  ApiParam,
} from '@nestjs/swagger';

import { HallsService } from './halls.service';
import { CreateHallDto } from './dto/create-hall.dto';
import { HallResponseDto, HallWithSeatsResponseDto } from './dto/hall-response.dto';

@ApiTags('Halls')
@Controller('halls')
export class HallsController {
  constructor(
    private readonly hallsService: HallsService,
  ) {}

  @Post()
  @ApiCreatedResponse({
    description: 'Зал успішно створено',
    type: HallResponseDto,
  })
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
  @ApiOkResponse({
    description: 'Список залів',
    type: HallResponseDto,
    isArray: true,
  })
  findAll() {
    return this.hallsService.findAll();
  }

  @Get(':id')
  @ApiParam({
    name: 'id',
    required: true,
    description: 'MongoDB ObjectId залу (24 шістнадцяткові символи)',
    schema: {
      type: 'string',
      format: 'objectid',
      pattern: '^[0-9a-fA-F]{24}$',
      example: '674f1a2b3c4d5e6f78901234',
    },
  })
  @ApiOkResponse({
    description: 'Зал із переліком усіх місць',
    type: HallWithSeatsResponseDto,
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
  @ApiParam({
    name: 'id',
    required: true,
    description: 'MongoDB ObjectId залу (24 шістнадцяткові символи)',
    schema: {
      type: 'string',
      format: 'objectid',
      pattern: '^[0-9a-fA-F]{24}$',
      example: '674f1a2b3c4d5e6f78901234',
    },
  })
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
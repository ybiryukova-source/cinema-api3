import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';

import {
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@ApiTags('Bookings')
@Controller()
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  @Get('bookings')
  @ApiOperation({
    summary: 'Get all bookings',
  })
  @ApiResponse({
    status: 200,
    description: 'List of all bookings',
  })
  findAll() {
    return this.bookingsService.findAll();
  }

  @Post('showings/:id/bookings')
  @ApiOperation({
    summary: 'Create a booking for a showing',
  })
  @ApiParam({
    name: 'id',
    required: true,
    description: 'MongoDB ObjectId сеансу (24 шістнадцяткові символи)',
    schema: {
      type: 'string',
      format: 'objectid',
      pattern: '^[0-9a-fA-F]{24}$',
      example: '674f1a2b3c4d5e6f78901234',
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Booking created',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input, ObjectId format or seat coordinates',
  })
  @ApiResponse({
    status: 404,
    description: 'Showing not found',
  })
  @ApiResponse({
    status: 409,
    description: 'One or more seats are already booked',
  })
  create(
    @Param('id') id: string,
    @Body() dto: CreateBookingDto,
  ) {
    return this.bookingsService.create(id, dto);
  }

  @Get('showings/:id/bookings')
  @ApiOperation({
    summary: 'Get bookings for a showing',
  })
  @ApiParam({
    name: 'id',
    required: true,
    description: 'MongoDB ObjectId сеансу (24 шістнадцяткові символи)',
    schema: {
      type: 'string',
      format: 'objectid',
      pattern: '^[0-9a-fA-F]{24}$',
      example: '674f1a2b3c4d5e6f78901234',
    },
  })
  @ApiResponse({
    status: 200,
    description: 'List of showing bookings',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid MongoDB ObjectId format',
  })
  @ApiResponse({
    status: 404,
    description: 'Showing not found',
  })
  findByShowing(@Param('id') id: string) {
    return this.bookingsService.findByShowing(id);
  }

  @Delete('bookings/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Cancel a booking',
  })
  @ApiParam({
    name: 'id',
    required: true,
    description: 'MongoDB ObjectId бронювання (24 шістнадцяткові символи)',
    schema: {
      type: 'string',
      format: 'objectid',
      pattern: '^[0-9a-fA-F]{24}$',
      example: '674f1a2b3c4d5e6f78901234',
    },
  })
  @ApiResponse({
    status: 204,
    description: 'Booking cancelled',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid ObjectId format',
  })
  @ApiResponse({
    status: 404,
    description: 'Booking not found',
  })
  async remove(@Param('id') id: string): Promise<void> {
    await this.bookingsService.remove(id);
  }
}
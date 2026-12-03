import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class BookingSeatDto {
  @ApiProperty({
    example: 1,
    description: 'Номер ряду',
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  row: number;

  @ApiProperty({
    example: 5,
    description: 'Номер місця',
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  seat: number;
}

export class CreateBookingDto {
  @ApiProperty({
    type: [BookingSeatDto],
    description: 'Список місць для бронювання',
    example: [
      { row: 1, seat: 5 },
      { row: 1, seat: 6 },
    ],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => BookingSeatDto)
  seats: BookingSeatDto[];
}
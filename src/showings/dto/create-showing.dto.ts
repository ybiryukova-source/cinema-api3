import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsMongoId,
  Min,
} from 'class-validator';

export class CreateShowingDto {
  @ApiProperty({
    example: '674f1a2b3c4d5e6f78901234',
    format: 'objectId',
  })
  @IsMongoId()
  filmId: string;

  @ApiProperty({
    example: '674f1a2b3c4d5e6f78901235',
    format: 'objectId',
  })
  @IsMongoId()
  hallId: string;

  @ApiProperty({
    example: '2027-01-15T18:00:00.000Z',
    description: 'Дата та час початку сеансу',
  })
  @IsDateString()
  startsAt: string;

  @ApiProperty({
    example: 12500,
    description: 'Ціна квитка в копійках',
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  price: number;
}
import { ApiProperty } from '@nestjs/swagger';

export class ShowingDetailsDto {
  @ApiProperty({ example: '674f1a2b3c4d5e6f78901234' })
  id: string;

  @ApiProperty({ example: 'Interstellar' })
  film: string;

  @ApiProperty({ example: 'Зал №1' })
  hall: string;

  @ApiProperty({ example: '2027-01-15T18:00:00.000Z' })
  startsAt: Date;

  @ApiProperty({ example: 12500 })
  price: number;
}

export class ShowingsPageDto {
  @ApiProperty({ type: [ShowingDetailsDto] })
  items: ShowingDetailsDto[];

  @ApiProperty({ example: 4 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;
}
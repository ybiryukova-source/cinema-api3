import { ApiProperty } from '@nestjs/swagger';

export class HallResponseDto {
  @ApiProperty({
    example: '674f1a2b3c4d5e6f78901234',
    description: 'Унікальний ідентифікатор залу',
  })
  id: string;

  @ApiProperty({ example: 'Зал №1' })
  name: string;

  @ApiProperty({ example: 10 })
  rows: number;

  @ApiProperty({ example: 12 })
  seatsPerRow: number;

  @ApiProperty({ example: '2026-11-29T12:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-11-29T12:00:00.000Z' })
  updatedAt: Date;
}

export class HallWithSeatsResponseDto extends HallResponseDto {
  @ApiProperty({
    example: [
      { row: 1, seat: 1 },
      { row: 1, seat: 2 },
    ],
    type: 'array',
    items: {
      type: 'object',
      properties: {
        row: { type: 'number', example: 1 },
        seat: { type: 'number', example: 1 },
      },
    },
  })
  seats: { row: number; seat: number }[];
}
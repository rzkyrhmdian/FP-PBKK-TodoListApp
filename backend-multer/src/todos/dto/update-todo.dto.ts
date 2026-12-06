import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateTodoDto } from './create-todo.dto';

export class UpdateTodoDto extends PartialType(CreateTodoDto) {
  @ApiPropertyOptional({
    example: true,
    description: 'Status penyelesaian tugas',
  })
  @IsOptional()
  @IsBoolean()
  completed?: boolean;
}

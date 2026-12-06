import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { handlePrismaError } from '../common/prisma-error.handler';
import { TodosService } from './todos.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { TodoFilterDto } from './dto/todo-filter.dto';

interface RequestWithUser extends Request {
  user: {
    id: string;
    username: string;
    email: string;
  };
}

@ApiTags('Todos')
@ApiBearerAuth()
@Controller('todos')
@UseGuards(JwtAuthGuard)
export class TodosController {
  constructor(private readonly todosService: TodosService) {}

  @Post()
  @ApiOperation({ summary: 'Buat tugas baru untuk pengguna yang sedang login' })
  @ApiResponse({ status: 201, description: 'Tugas berhasil dibuat' })
  async create(
    @Body() createTodoDto: CreateTodoDto,
    @Request() req: RequestWithUser,
  ) {
    try {
      return await this.todosService.create(req.user.id, createTodoDto);
    } catch (error) {
      handlePrismaError(error, 'Create todo');
    }
  }

  @Get()
  @UsePipes(new ValidationPipe({ transform: true }))
  @ApiOperation({
    summary:
      'Ambil daftar tugas pribadi milik pengguna login (mendukung filter, rentang tanggal kalender, sorting, dan paginasi)',
  })
  async findAll(
    @Query() filterDto: TodoFilterDto,
    @Request() req: RequestWithUser,
  ) {
    try {
      return await this.todosService.findAll(req.user.id, filterDto);
    } catch (error) {
      handlePrismaError(error, 'Fetch todos');
    }
  }

  @Get('public')
  @UsePipes(new ValidationPipe({ transform: true }))
  @ApiOperation({
    summary: 'Ambil feed tugas publik komunitas dari seluruh pengguna',
  })
  async findPublic(@Query() filterDto: TodoFilterDto) {
    try {
      return await this.todosService.findPublic(filterDto);
    } catch (error) {
      handlePrismaError(error, 'Fetch public todos');
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Ambil detail satu tugas berdasarkan ID' })
  @ApiParam({ name: 'id', description: 'UUID tugas' })
  @ApiResponse({ status: 200, description: 'Detail tugas ditemukan' })
  @ApiResponse({ status: 403, description: 'Tidak memiliki akses ke tugas privat orang lain' })
  @ApiResponse({ status: 404, description: 'Tugas tidak ditemukan' })
  async findOne(@Param('id') id: string, @Request() req: RequestWithUser) {
    try {
      return await this.todosService.findOne(id, req.user.id);
    } catch (error) {
      handlePrismaError(error, 'Fetch todo detail');
    }
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Perbarui informasi, status selesai, atau lampiran tugas milik sendiri' })
  @ApiParam({ name: 'id', description: 'UUID tugas' })
  async update(
    @Param('id') id: string,
    @Body() updateTodoDto: UpdateTodoDto,
    @Request() req: RequestWithUser,
  ) {
    try {
      return await this.todosService.update(id, updateTodoDto, req.user.id);
    } catch (error) {
      handlePrismaError(error, 'Update todo');
    }
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Hapus tugas milik sendiri beserta lampiran gambar terkait dari penyimpanan',
  })
  @ApiParam({ name: 'id', description: 'UUID tugas' })
  async remove(@Param('id') id: string, @Request() req: RequestWithUser) {
    try {
      return await this.todosService.remove(id, req.user.id);
    } catch (error) {
      handlePrismaError(error, 'Delete todo');
    }
  }
}

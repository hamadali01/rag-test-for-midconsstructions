import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { RagService } from './rag.service';
import { QueryDto } from './dto/query.dto';

@Controller()
export class RagController {
  constructor(private readonly ragService: RagService) {}

  @Post('query')
  async query(@Body() queryDto: QueryDto) {
    if (!queryDto.query || queryDto.query.trim() === '') {
      throw new HttpException('Query cannot be empty', HttpStatus.BAD_REQUEST);
    }
    return this.ragService.processQuery(queryDto.query);
  }
}

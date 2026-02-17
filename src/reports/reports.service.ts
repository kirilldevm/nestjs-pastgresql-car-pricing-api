import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/users/user.entity';
import { Repository } from 'typeorm';
import { ApproveReportDto } from './dtos/approve-report.dto';
import { CreateReportDto } from './dtos/create-report.dto';
import { GetEstimateDto } from './dtos/get-estimateDto';
import { Report } from './report.entity';

@Injectable()
export class ReportsService {
  constructor(@InjectRepository(Report) private repo: Repository<Report>) {}

  async getEstimate(estimateDto: GetEstimateDto): Promise<Report[]> {
    const query = this.repo.createQueryBuilder('report');
    query.select('AVG(report.price)', 'price');
    if (estimateDto.make) {
      query.andWhere('report.make = :make', { make: estimateDto.make });
    }
    if (estimateDto.model) {
      query.andWhere('report.model = :model', { model: estimateDto.model });
    }
    if (estimateDto.year) {
      query.andWhere('report.year = :year BETWEEN -3 AND 3', {
        year: estimateDto.year,
      });
    }
    if (estimateDto.mileage) {
      query.andWhere('report.mileage = :mileage', {
        mileage: estimateDto.mileage,
      });
    }
    if (estimateDto.longitude) {
      query.andWhere('report.longitude = :longitude BETWEEN -5 AND 5', {
        longitude: estimateDto.longitude,
      });
    }
    if (estimateDto.latitude) {
      query.andWhere('report.latitude = :latitude BETWEEN -5 AND 5', {
        latitude: estimateDto.latitude,
      });
    }
    query.limit(3);
    const reports = await query.getMany();

    return reports;
  }

  create(reportDto: CreateReportDto, user: User): Promise<Report> {
    const report = this.repo.create({ ...reportDto, user });
    return this.repo.save(report);
  }

  approve(id: string, body: ApproveReportDto): Promise<Report> {
    return this.repo.findOne({ where: { id: parseInt(id) } }).then((report) => {
      if (!report) {
        throw new NotFoundException('Report not found');
      }
      report.approved = body.approved;
      return this.repo.save(report);
    });
  }
}

import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';

const USER_SORT_FILEDS = ['id', 'name', 'createdAt'] as const;
const SORT_ORDERS = ['ASC', 'DESC'] as const;

export type UserSortField = (typeof USER_SORT_FILEDS)[number];
export type SortOrder = (typeof SORT_ORDERS)[number];

export class QueryUserDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

  @IsOptional()
  @IsIn([...USER_SORT_FILEDS])
  sortBy: UserSortField = 'id';

  @Transform(({ value }) =>
    typeof value === 'string' ? value.toUpperCase() : value,
  )
  @IsOptional()
  @IsIn([...SORT_ORDERS])
  sortOrder: SortOrder = 'ASC';
}

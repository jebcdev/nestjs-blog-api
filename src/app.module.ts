import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';

@Module({
  exports:[],
 imports: [
         ServeStaticModule.forRoot({
                  rootPath: join(__dirname, "..", "public"), // Adjust the path to your static files
              }), 
          ConfigModule.forRoot({
            isGlobal: true,
          }),// const envVar = this.configService.get<string>('envVar');
          TypeOrmModule.forRoot({
              type: (process.env.DB_TYPE as any) || "postgres",
              host: process.env.DB_HOST || "localhost",
              port: process.env.DB_PORT
                  ? parseInt(process.env.DB_PORT)
                  : 5432,
              username: process.env.DB_USER || "postgres",
              password: process.env.DB_PASSWORD || "postgres",
              database: process.env.DB_NAME || "03-typeorm-pg",
              autoLoadEntities: true,
              synchronize: true,
              logging:true
          }),
        ],
  controllers: [],
  providers: [],
})
export class AppModule {}

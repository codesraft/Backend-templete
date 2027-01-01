import 'dotenv/config'
import { defineConfig } from 'prisma/config'

export default defineConfig({
    schema: 'prisma/schema',
    migrations: {
        path: 'prisma/migrations',
    },
    datasource: {
        // not env(): `prisma generate` runs on install, before .env exists
        url: process.env.DATABASE_URL ?? '',
    },
})

# Backend Template

A starter for REST APIs built with Express 5, TypeScript, Prisma 7 and PostgreSQL. It gives you the project structure, error handling, validation, auth middleware and file upload helpers, so you can start writing features.

It does **not** include register or login endpoints. The tools for building them are here (see [Authentication](#authentication)).

## Tech stack

| Area | Package | Used for |
| :--- | :--- | :--- |
| Server | `express` 5 | HTTP API |
| Language | `typescript`, `tsx` | type checking, watch mode in development |
| Build | `typescript` (`tsc`) | compiles the app into `dist/` |
| Database | `prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg` | PostgreSQL schema, migrations and queries |
| Validation | `zod` | request body validation |
| Auth | `jsonwebtoken`, `bcryptjs`, `cookie-parser` | tokens, password hashing, cookies |
| Security | `helmet`, `cors` | security headers, allowed origin |
| Uploads | `multer`, `cloudinary` | multipart forms, file storage |
| Utilities | `dotenv`, `http-status` | environment variables, status code names |
| Code style | `@biomejs/biome` | lint and format |

## Getting started

You need Node.js 22 or newer and a PostgreSQL database.

```bash
git clone <repo-url> my-backend
cd my-backend
npm install            # also generates the Prisma client
cp .env.example .env   # set DATABASE_URL and both JWT secrets
npm run db:migrate     # creates the tables
npm run dev            # http://localhost:5000
```

Check that it works:

```bash
curl -X POST http://localhost:5000/api/v1/example \
  -H "Content-Type: application/json" \
  -d '{"email":"a@b.com","password":"Passw0rd!"}'
```

## Environment variables

| Variable | Required | Notes |
| :--- | :--- | :--- |
| `DATABASE_URL` | yes | `postgresql://USER:PASSWORD@HOST:5432/DB_NAME?schema=public` |
| `JWT_ACCESS_SECRET` | yes | generate with `openssl rand -hex 32` |
| `JWT_REFRESH_SECRET` | yes | use a different value from the access secret |
| `NODE_ENV` | no | `development` shows error details in responses |
| `PORT` | no | default `5000` |
| `JWT_ACCESS_EXPIRES_IN` | no | default `1d` |
| `JWT_REFRESH_EXPIRES_IN` | no | default `7d` |
| `FRONTEND_URL` | for browser clients | origin allowed by CORS |
| `BCRYPT_SALT_ROUNDS` | no | read it when you hash passwords |
| `BACKEND_URL` | no | for building links back to this API |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | for uploads | from the Cloudinary dashboard |

The app refuses to start if a required variable is missing. All variables are read in `src/app/config/index.ts`; add new ones there and in `.env.example`.

## Scripts

| Script | What it does |
| :--- | :--- |
| `npm run dev` | runs the server and restarts on changes |
| `npm run build` | compiles to `dist/` with `tsc` |
| `npm start` | runs the built server |
| `npm run db:migrate` | creates and applies a migration (development) |
| `npm run db:deploy` | applies existing migrations (production) |
| `npm run lint:check`, `npm run lint:fix` | Biome lint |
| `npm run format:check`, `npm run format` | Biome format |
| `npm run check`, `npm run check:fix` | Biome lint, format and import order |

## Project structure

```text
prisma/
  schema/                 schema.prisma, enums.prisma, user.prisma
  migrations/             created by `npm run db:migrate`, commit it
prisma.config.ts          Prisma CLI settings
src/
  server.ts               connects to the database, starts the server
  app.ts                  middleware and route mounting
  app/
    config/               environment variables
    lib/                  Prisma, Cloudinary and Multer clients
    middleware/           auth, validation, not found, error handler
    module/               one folder per feature
    utils/                JWT, responses, errors, async wrapper, uploads
  generated/prisma/       generated client, not committed
```

## How it works

A request goes through:

```text
helmet, cors, body and cookie parsers
  -> router (src/app.ts)
  -> auth() and validateRequest()   optional, per route
  -> controller                     reads the request, sends the response
  -> service                        business logic and database queries
```

Unknown routes go to `notFound`. Errors go to `globalErrorHandler`.

### Feature modules

Each folder in `src/app/module/` holds one feature. `example` shows the pattern:

| File | Holds |
| :--- | :--- |
| `example.route.ts` | URLs and their middleware |
| `example.controller.ts` | request and response handling |
| `example.service.ts` | business logic and queries |
| `example.validation.ts` | Zod schemas |
| `example.interface.ts` | TypeScript types |

### Responses and errors

Send successful responses with `sendResponse`:

```ts
sendResponse(res, {
  statusCode: httpStatus.OK,
  success: true,
  message: "Users fetched",
  data: users,
});
```

Wrap controllers in `catchAsync`, and throw `AppError` for expected failures:

```ts
throw new AppError(httpStatus.NOT_FOUND, "User not found");
```

The error handler also translates common Prisma errors. In production, 4xx responses keep their message and 5xx responses only say `Internal Server Error`.

### Validation

`validateRequest(schema)` checks `req.body` against a Zod object schema and returns `400` with the first error message. It does not check query or route parameters.

### Authentication

- `jwtUtils.createToken(payload, secret, expiresIn)` signs a token. The payload must contain `userId`, `email`, `name` and `role`.
- `auth()` allows any logged-in user. `auth(Role.ADMIN)` allows only the listed roles. `Role` comes from `src/generated/prisma/enums`.
- The token is read from the `accessToken` cookie or the `Authorization: Bearer <token>` header.
- Blocked and deleted users are rejected. The current user is available as `req.user`.

To build login, find the user, compare the password with `bcryptjs`, then create the tokens.

### File uploads

Use `upload` to receive the file in memory, then send it to Cloudinary:

```ts
router.post("/avatar", auth(), upload.single("file"), UserController.uploadAvatar);

// in the service
const { url, publicId } = await uploadToCloudinary(file, { folder: "avatars" });
```

`deleteFromCloudinary(publicId)` removes a file. Multer has no size or type limit here, so add one in `src/app/lib/multer.ts` before accepting public uploads.

### Database

Models live in `prisma/schema/`, one file per domain. The template ships with a `User` model and the `Role` and `UserStatus` enums. After changing a model, run `npm run db:migrate`, then `npx prisma generate`. Relative imports must end in `.js`, because Node runs the compiled ES modules.

`src/app/utils/seed.ts` is a commented-out example for creating a first admin. It needs extra config values before you can use it.

## Adding a feature

1. Copy `src/app/module/example` to a new folder and rename the files.
2. Add the model in `prisma/schema/`, then run `npm run db:migrate` and `npx prisma generate`.
3. Mount the router in `src/app.ts`:

   ```ts
   app.use("/api/v1/products", ProductRoutes);
   ```

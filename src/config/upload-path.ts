import * as path from "path";

export const UPLOAD_PATH = path.resolve(
    process.env.NODE_ENV === 'production' ? '/data/uploads' : 'uploads'
);

import fs from 'fs';
import path from 'path';
import Sequelize from 'sequelize';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const basename = path.basename(__filename);

const sequelizeModule = require('../db.js');
const sequelize = sequelizeModule?.default ?? sequelizeModule;

const db = {};

fs.readdirSync(__dirname)
  .filter((file) => {
    return (
      file.indexOf('.') !== 0 &&
      file !== basename &&
      file.slice(-3) === '.js' &&
      file.indexOf('.test.js') === -1
    );
  })
  .forEach((file) => {
    const modelFactory = require(path.join(__dirname, file));

    const factory =
      typeof modelFactory === 'function'
        ? modelFactory
        : (modelFactory?.default ?? null);

    if (typeof factory !== 'function') {
      throw new Error(
        `El modelo "${file}" no exporta una factory function. Usa: export default (sequelize, DataTypes) => Model`
      );
    }

    const model = factory(sequelize, Sequelize.DataTypes);

    if (!model?.name) {
      throw new Error(`Modelo inválido en "${file}". No tiene "name".`);
    }

    db[model.name] = model;
  });

Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

export default db;
export { sequelize, Sequelize };

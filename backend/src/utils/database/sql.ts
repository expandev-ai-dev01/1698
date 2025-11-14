import sql, { ConnectionPool, IRecordSet, Request } from 'mssql';
import { config } from '@/config';
import { ExpectedReturn } from './types';

let pool: ConnectionPool;

/**
 * @summary Gets the singleton connection pool, creating it if it doesn't exist.
 * @returns {Promise<ConnectionPool>} The SQL Server connection pool.
 */
export async function getPool(): Promise<ConnectionPool> {
  if (!pool) {
    try {
      pool = new ConnectionPool(config.database);
      await pool.connect();
      console.log('Database connection pool established.');
    } catch (err) {
      console.error('Database connection failed:', err);
      // Exit the process if the database connection fails on startup
      process.exit(1);
    }
  }
  return pool;
}

/**
 * @summary Executes a stored procedure against the database.
 * @param {string} routine - The name of the stored procedure (e.g., '[schema].[spName]').
 * @param {object} [parameters={}] - An object containing the parameters for the stored procedure.
 * @param {ExpectedReturn} [expectedReturn=ExpectedReturn.None] - The expected return type.
 * @returns {Promise<any>} The result of the database operation.
 */
export async function dbRequest(
  routine: string,
  parameters: object = {},
  expectedReturn: ExpectedReturn = ExpectedReturn.None
): Promise<any> {
  const dbPool = await getPool();
  const request: Request = dbPool.request();

  for (const key in parameters) {
    if (Object.prototype.hasOwnProperty.call(parameters, key)) {
      const value = (parameters as any)[key];
      // mssql library determines the SQL type based on the JS type
      request.input(key, value);
    }
  }

  try {
    const result = await request.execute(routine);

    switch (expectedReturn) {
      case ExpectedReturn.Single:
        return result.recordset?.[0] || null;
      case ExpectedReturn.Multi:
        return result.recordsets;
      case ExpectedReturn.AffectedRows:
        return { affectedRows: result.rowsAffected[0] || 0 };
      case ExpectedReturn.None:
      default:
        return;
    }
  } catch (error) {
    console.error(`Error executing stored procedure ${routine}:`, error);
    // Re-throw the error to be handled by the service layer/error middleware
    throw error;
  }
}

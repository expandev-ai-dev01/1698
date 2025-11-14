/**
 * @summary Defines the expected return type from a database request.
 */
export enum ExpectedReturn {
  /** No data is expected to be returned. */
  None,
  /** A single record is expected. Returns the first record or null. */
  Single,
  /** Multiple records are expected. Returns an array of records. */
  Multi,
  /** The number of affected rows is expected. */
  AffectedRows,
}

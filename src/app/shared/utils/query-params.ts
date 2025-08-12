
type KeySafe<T> =
  T extends string ? never :
    keyof T extends string
      ? `${keyof T & string}` | `${keyof T & string},${string}`
      : never;


export interface QueryParams<T> {
  columns?: KeySafe<T>[];
}

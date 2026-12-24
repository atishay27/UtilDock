/** Sample documents behind the "Load sample" button on each tool. */

export const SAMPLE_DOCUMENT = `{
  "service": "checkout-api",
  "version": "2.4.1",
  "region": "eu-west-1",
  "healthy": true,
  "replicas": 3,
  "lastDeploy": "2026-07-28T09:14:22Z",
  "limits": { "cpu": "500m", "memory": "512Mi", "timeoutSeconds": 30 },
  "features": { "applePay": true, "giftCards": false, "splitPayment": null },
  "endpoints": [
    { "id": "ep-1", "path": "/v2/checkout", "method": "POST", "p99Ms": 184, "public": true },
    { "id": "ep-2", "path": "/v2/checkout/{id}", "method": "GET", "p99Ms": 46, "public": true },
    { "id": "ep-3", "path": "/internal/metrics", "method": "GET", "p99Ms": 12, "public": false }
  ],
  "owners": ["payments-team", "sre"]
}`;

export const SAMPLE_MINIFIED =
  '{"service":"checkout-api","version":"2.4.1","healthy":true,"replicas":3,"limits":{"cpu":"500m","memory":"512Mi"},"owners":["payments-team","sre"]}';

/** Deliberately broken: a trailing comma and a single-quoted string. */
export const SAMPLE_BROKEN = `{
  "service": "checkout-api",
  "version": '2.4.1',
  "replicas": 3,
  "owners": ["payments-team", "sre"],
}`;

/** Something to repair: twelve fixes of eleven kinds, a comment and a trailing comma. */
export const SAMPLE_REPAIR = `{
  // copied out of a deploy log
  service: 'checkout-api',
  "version": "2.4.1"
  "healthy": True,
  "timeoutSeconds": +30,
  "p99Ms": NaN,
  "region": eu-west-1,
  "logs": "C:\\checkout\\logs",
  "features": { "applePay": true, "splitPayment": None, },
  "owners": ["payments-team",, "sre"],
  "endpoints": [
    { "id": "ep-1", "path" "/v2/checkout" }`;

/** Rows for the CSV converter: nesting, a list, an id past 2^53 and a key only one row has. */
export const SAMPLE_ROWS = `[
  {
    "order": 9007199254740993,
    "customer": { "name": "Lovelace, Ada", "city": "London" },
    "items": ["keyboard", "cable"],
    "total": 84.5
  },
  {
    "order": 9007199254740994,
    "customer": { "name": "Grace \\"Amazing\\" Hopper", "city": "New York" },
    "items": ["monitor"],
    "total": 219,
    "note": "Leave at the desk"
  }
]`;

/** The other way: leading zeros, a phone number, a line break in a cell and a short row. */
export const SAMPLE_CSV = `id,name,postcode,phone,active,score
1,"Lovelace, Ada",02134,+442071234567,true,9.5
2,"Hopper, Grace",10001,+12125550100,false,8
3,"Turing, Alan
(Bletchley)",00501,+441908640404,true,7.25
4,Unknown,30301
`;

/** For the TypeScript tool: a key only one order has, a mixed type, a null and a shape used twice. */
export const SAMPLE_TYPES = `{
  "orders": [
    {
      "id": 1042,
      "status": "shipped",
      "customer": { "name": "Ada Lovelace", "email": "ada@example.com" },
      "billingAddress": { "city": "London", "postcode": "W1J 7NT" },
      "shippingAddress": { "city": "London", "postcode": "EC1A 1BB" },
      "items": [
        { "sku": "KB-87", "quantity": 1, "price": 84.5 },
        { "sku": "CB-02", "quantity": 2, "price": 6, "giftWrap": true }
      ],
      "trackingNumber": "RM123456785GB"
    },
    {
      "id": "draft-7",
      "status": "draft",
      "customer": { "name": "Grace Hopper", "email": null },
      "billingAddress": { "city": "New York", "postcode": "10001" },
      "shippingAddress": { "city": "Arlington", "postcode": "22202" },
      "items": [],
      "trackingNumber": null,
      "note": "Leave at the desk"
    }
  ],
  "next-page": null,
  "warnings": []
}`;

export const SAMPLE_DIFF_LEFT = `{
  "service": "checkout-api",
  "version": "2.4.0",
  "healthy": true,
  "replicas": 3,
  "limits": { "cpu": "500m", "memory": "512Mi" },
  "features": { "applePay": true, "giftCards": false },
  "endpoints": [
    { "id": "ep-1", "path": "/v2/checkout", "p99Ms": 184 },
    { "id": "ep-2", "path": "/v2/checkout/{id}", "p99Ms": 46 }
  ],
  "owners": ["payments-team", "sre"]
}`;

export const SAMPLE_DIFF_RIGHT = `{
  "healthy": true,
  "service": "checkout-api",
  "version": "2.4.1",
  "replicas": 5,
  "limits": { "cpu": "1000m", "memory": "512Mi" },
  "features": { "applePay": true, "giftCards": false, "splitPayment": true },
  "endpoints": [
    { "id": "ep-2", "path": "/v2/checkout/{id}", "p99Ms": 46 },
    { "id": "ep-1", "path": "/v2/checkout", "p99Ms": 211 },
    { "id": "ep-3", "path": "/internal/metrics", "p99Ms": 12 }
  ],
  "owners": ["payments-team"]
}`;

export const SAMPLE_SCHEMA = `{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["service", "version", "replicas"],
  "additionalProperties": true,
  "properties": {
    "service": { "type": "string", "minLength": 1 },
    "version": { "type": "string", "pattern": "^\\\\d+\\\\.\\\\d+\\\\.\\\\d+$" },
    "healthy": { "type": "boolean" },
    "replicas": { "type": "integer", "minimum": 1, "maximum": 10 },
    "lastDeploy": { "type": "string", "format": "date-time" },
    "owners": {
      "type": "array",
      "minItems": 1,
      "items": { "type": "string" }
    },
    "endpoints": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["id", "path", "method"],
        "properties": {
          "id": { "type": "string" },
          "path": { "type": "string" },
          "method": { "enum": ["GET", "POST", "PUT", "PATCH", "DELETE"] },
          "p99Ms": { "type": "number", "minimum": 0 }
        }
      }
    }
  }
}`;

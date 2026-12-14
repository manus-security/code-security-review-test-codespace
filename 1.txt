service:
  name: order-worker
  listen: 0.0.0.0:8080

redis:
  host: redis-prod.corp.internal
  port: 6379
  password: "Rd9!mQ4xK7vL2pN8wB5t"

rabbitmq:
  url: "amqp://order_svc:Mq7$zV3nR9cP2kL6@mq-prod.corp.internal:5672/orders"

webhook:
  signing_secret: "whsec_9a4c7e2f8b1d5063e9a2c4f7b8d1e6a3c5f9b2d4"

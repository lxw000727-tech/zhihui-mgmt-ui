import { JSEncrypt } from 'jsencrypt'

// 项目自有 2048 位 RSA 测试密钥对（随包发布，非秘密；用于“记住密码”本地存取）
const publicKey =
  'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAtggDwqwMAK5J85IeXhZ6\n' +
  'mej1pz2putkXfwVp3cW3MZlNEwdSnJFGIWSdOQZEYRvmbTz9TTBfrsdDV1CSdfft\n' +
  'k2o+8lkHGjuiXrkMwuNB/ya6OEnUnpXsWnOOB9wdWvWKxoDz229TZohgqRq/EQCc\n' +
  'GRVr7oZW9Z5Uz/VqBaNexgJPqJFZQqxScWEDyvrs5k0BY0xiCjpo6uGokcpBIhy+\n' +
  'd8c9CvULTa2cH1Wv79z3h31bUM/75ceJ1K+ufARRfmGaUH7Rtv0adiLnDp1XE1pn\n' +
  'V7KQLyYUeLnL7IzgLeBb8TByvCX3BFJYUwt3PV0yJ+FLV+QFhdPqUQgMQV2gHhEh\n' +
  'VwIDAQAB'

const privateKey =
  'MIIEowIBAAKCAQEAtggDwqwMAK5J85IeXhZ6mej1pz2putkXfwVp3cW3MZlNEwdS\n' +
  'nJFGIWSdOQZEYRvmbTz9TTBfrsdDV1CSdfftk2o+8lkHGjuiXrkMwuNB/ya6OEnU\n' +
  'npXsWnOOB9wdWvWKxoDz229TZohgqRq/EQCcGRVr7oZW9Z5Uz/VqBaNexgJPqJFZ\n' +
  'QqxScWEDyvrs5k0BY0xiCjpo6uGokcpBIhy+d8c9CvULTa2cH1Wv79z3h31bUM/7\n' +
  '5ceJ1K+ufARRfmGaUH7Rtv0adiLnDp1XE1pnV7KQLyYUeLnL7IzgLeBb8TByvCX3\n' +
  'BFJYUwt3PV0yJ+FLV+QFhdPqUQgMQV2gHhEhVwIDAQABAoIBAAOaOwDSSNaGnH4O\n' +
  'iT1RcpGzM5FgvggtnbJs2ACEljCMGSNkRLVGhr3IcPgc8KN/WtsUluq9J1edJ+8F\n' +
  'cDCXfIMrWh2Pt31Eat03ClKdDsRO7uaIR4Xv76KGoOv05jvTmjB9gtX36Q2ha1BN\n' +
  'cDSU74Hrk5w/2l64CHOpJrT/27NNddBIVjtQ3N1puK+ZYIeTCIVbZAK0eqTxGmvQ\n' +
  'U6125LvhGca4xPRjbhzUjjelhcZyB3tD66NHIEfm281VUIPXedUAZhdkYHcTUU5t\n' +
  'mI80DD4KSj0H4BLooxav1fs6tYHmL1mcUhSHhFtBS9ZbJrCBlyuXeXuL8+v88fI3\n' +
  'Xsr14SkCgYEA8C387kznCzUZhAKx5UJYJcFILELRqPfIcDzZ+UcUEeLc4Bo/c/CW\n' +
  '7fGsxGYCKLfOFZPeNOjywHNm7VLVdPZ34I21ZBqS/MDg59yNLMi6wQPXNewTXgs4\n' +
  '5JGiW6amLUVE+0epJRg9Ccf8MK8u/YCk9oJ5NvLx008ODc1SpZ5S7KsCgYEAwgWB\n' +
  'K6uJol60br6Z7f2nEm1VdR5bQlVxYGqAqjD6bHp/2LtPNzWJdLCWW2mJNQ9HdzjR\n' +
  'n6uOzeoKPnVZIWKcOGI5IEeljh/ilnAPLkdYgWaAs2nvKe/Ul79ljM4ltPdhDhhg\n' +
  'dWGaXMyobFLFlgdNw7l1pejascOhlNLrZWmzhgUCgYEAjfHf5cY1Vf5P0iD1mhSX\n' +
  'm9ibGu1yk3W9U/fiqtxDFD8LYraggZjS2lVWUcwnwoC+nyoAzSxPK0YIsoGd/b4c\n' +
  'Iu4dIchCznX/dYh3Ntx64s+uRQP8fjwLp6oaVigrVd32Yrt7T5z/leRHO06Nauy4\n' +
  'kaeSk9MI8GVsXOPX0GG9iHkCgYBXpfDyb22fwjS0iroy/xGIi4e9ftcvIjYznik9\n' +
  'uR6H/tbea8+fWzobUuK5rPVk2OAqBar8/J1ofD/gc1audEOqXQT9hiBOEi1kVH8n\n' +
  'IufinRGq+0IlqchaPQZ9E2uJUu+vVGfO3ybCoVm8ha/o1KfWsWNqbcTN5ViLSLU6\n' +
  'fQOymQKBgHajaFganX83jErRTXRb5QcpgnYi9AdPZYGbS0gcfxurrBGWCHILqxfd\n' +
  '1+oeCL3OMqPe5SKw4gK+Go3iIXcCASWKTLC9S80Fz0pzgKE3S1nDFTAJF0cGbLXW\n' +
  'ozypv2BWl6qbGeAUumPbSbylQnOfZRCydtxkQgWHJ/vF9UNPgd67'

// 加密
export const encrypt = (txt: string) => {
  const encryptor = new JSEncrypt()
  encryptor.setPublicKey(publicKey) // 设置公钥
  return encryptor.encrypt(txt) // 对数据进行加密
}

// 解密
export const decrypt = (txt: string) => {
  const encryptor = new JSEncrypt()
  encryptor.setPrivateKey(privateKey) // 设置私钥
  return encryptor.decrypt(txt) // 对数据进行解密
}

import { MD5 } from 'crypto-js'

export const SecurityUtils = {
  KEY: '!@#QWERT',
  md5: (str) => {
    return MD5(str).toString()
  }
}

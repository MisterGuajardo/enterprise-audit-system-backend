import { PipeTransform, Injectable, ArgumentMetadata } from '@nestjs/common';
import DOMPurify from 'isomorphic-dompurify';

@Injectable()
export class SanitizePipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    if (value === undefined || value === null) {
      return value;
    }

    return this.sanitize(value);
  }

  private sanitize(value: any): any {
    if (typeof value === 'string') {
      return DOMPurify.sanitize(value, {
        ALLOWED_TAGS: [], 
        ALLOWED_ATTR: [],
      }).trim();
    }

    if (Array.isArray(value)) {
      return value.map((item) => this.sanitize(item));
    }

    if (typeof value === 'object' && value !== null && !(value instanceof Date)) {
      const sanitizedObject: Record<string, any> = {};
      
      for (const key of Object.keys(value)) {
        sanitizedObject[key] = this.sanitize(value[key]);
      }
      
      return sanitizedObject;
    }

    return value;
  }
}
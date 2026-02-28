/* eslint-disable */
import * as Router from 'expo-router';

export * from 'expo-router';

declare module 'expo-router' {
  export namespace ExpoRouter {
    export interface __routes<T extends string | object = string> {
      hrefInputParams: { pathname: Router.RelativePathString, params?: Router.UnknownInputParams } | { pathname: Router.ExternalPathString, params?: Router.UnknownInputParams } | { pathname: `/addEntry`; params?: Router.UnknownInputParams; } | { pathname: `/editEntry`; params?: Router.UnknownInputParams; } | { pathname: `/`; params?: Router.UnknownInputParams; } | { pathname: `/../New folder/app/addEntry`; params?: Router.UnknownInputParams; } | { pathname: `/../New folder/app/editEntry`; params?: Router.UnknownInputParams; } | { pathname: `/../New folder/app/index`; params?: Router.UnknownInputParams; } | { pathname: `/_sitemap`; params?: Router.UnknownInputParams; };
      hrefOutputParams: { pathname: Router.RelativePathString, params?: Router.UnknownOutputParams } | { pathname: Router.ExternalPathString, params?: Router.UnknownOutputParams } | { pathname: `/addEntry`; params?: Router.UnknownOutputParams; } | { pathname: `/editEntry`; params?: Router.UnknownOutputParams; } | { pathname: `/`; params?: Router.UnknownOutputParams; } | { pathname: `/../New folder/app/addEntry`; params?: Router.UnknownOutputParams; } | { pathname: `/../New folder/app/editEntry`; params?: Router.UnknownOutputParams; } | { pathname: `/../New folder/app/index`; params?: Router.UnknownOutputParams; } | { pathname: `/_sitemap`; params?: Router.UnknownOutputParams; };
      href: Router.RelativePathString | Router.ExternalPathString | `/addEntry${`?${string}` | `#${string}` | ''}` | `/editEntry${`?${string}` | `#${string}` | ''}` | `/${`?${string}` | `#${string}` | ''}` | `/../New folder/app/addEntry${`?${string}` | `#${string}` | ''}` | `/../New folder/app/editEntry${`?${string}` | `#${string}` | ''}` | `/../New folder/app/index${`?${string}` | `#${string}` | ''}` | `/_sitemap${`?${string}` | `#${string}` | ''}` | { pathname: Router.RelativePathString, params?: Router.UnknownInputParams } | { pathname: Router.ExternalPathString, params?: Router.UnknownInputParams } | { pathname: `/addEntry`; params?: Router.UnknownInputParams; } | { pathname: `/editEntry`; params?: Router.UnknownInputParams; } | { pathname: `/`; params?: Router.UnknownInputParams; } | { pathname: `/../New folder/app/addEntry`; params?: Router.UnknownInputParams; } | { pathname: `/../New folder/app/editEntry`; params?: Router.UnknownInputParams; } | { pathname: `/../New folder/app/index`; params?: Router.UnknownInputParams; } | { pathname: `/_sitemap`; params?: Router.UnknownInputParams; };
    }
  }
}

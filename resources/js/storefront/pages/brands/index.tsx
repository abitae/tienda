import { themedPages } from '@/storefront/with-storefront-theme';
import MegastorePage from '@/storefront/themes/megastore/pages/brands/index';
import ThemedPage from '@/storefront/themes/engine/pages/brands-index';

export default themedPages(MegastorePage, ThemedPage);

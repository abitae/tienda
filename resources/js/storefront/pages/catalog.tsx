import { themedPages } from '@/storefront/with-storefront-theme';
import MegastorePage from '@/storefront/themes/megastore/pages/catalog';
import ThemedPage from '@/storefront/themes/engine/pages/catalog';

export default themedPages(MegastorePage, ThemedPage);

import { themedPages } from '@/storefront/with-storefront-theme';
import MegastorePage from '@/storefront/themes/megastore/pages/pending-order';
import ThemedPage from '@/storefront/themes/engine/pages/pending-order';

export default themedPages(MegastorePage, ThemedPage);

import Map "mo:core/Map";
import MixinViews "mo:caffeineai-data-viewer/MixinViews";
import List "mo:core/List";

import CommonTypes "types/common";
import OrderTypes "types/orders";
import UserTypes "types/users";
import CatalogTypes "types/catalog";
import SerialTypes "types/serials";
import InventoryTypes "types/inventory";
import WarrantyTypes "types/warranty";
import OrdersApi "mixins/orders-api";
import UsersApi "mixins/users-api";
import CatalogApi "mixins/catalog-api";
import InventoryApi "mixins/inventory-api";
import WarrantyApi "mixins/warranty-api";
import AccountantApi "mixins/accountant-api";
import AdminApi "mixins/admin-api";
import SerialsApi "mixins/serials-api";
import ProductionReportApi "mixins/production-report-api";
import AlertTypes "types/alerts";

actor {
  // Core order state
  let orders : Map.Map<CommonTypes.OrderId, OrderTypes.Order>;
  let shipments : Map.Map<CommonTypes.OrderId, OrderTypes.Shipment>;
  let nextOrderId : { var value : Nat };
  let nextShipmentId : { var value : Nat };
  let users : Map.Map<Principal, UserTypes.UserProfile>;
  let chatMessages : List.List<OrderTypes.ChatMessage>;
  let nextChatId : { var value : Nat };

  // Battery model catalog
  let nextBatteryModelId : { var value : Nat };
  let batteryModels : Map.Map<CatalogTypes.BatteryModelId, CatalogTypes.BatteryModel>;

  // Serial / battery unit tracking
  let batteryUnits : Map.Map<SerialTypes.SerialId, SerialTypes.BatteryUnit>;

  // Inventory
  let nextInventoryId : { var value : Nat };
  let inventoryBatches : Map.Map<Nat, InventoryTypes.InventoryBatch>;
  let nextTransactionId : { var value : Nat };
  let inventoryTransactions : Map.Map<Nat, InventoryTypes.InventoryTransaction>;
  let nextSupplierId : { var value : Nat };
  let lowStockAlertPhone : { var value : Text };
  let lowStockAlerts : List.List<AlertTypes.LowStockAlert>;
  let suppliers : Map.Map<InventoryTypes.SupplierId, InventoryTypes.Supplier>;

  // Warranty
  let nextWarrantyId : { var value : Nat };
  let warrantyRecords : Map.Map<WarrantyTypes.WarrantyId, WarrantyTypes.WarrantyRecord>;
  let nextClaimId : { var value : Nat };
  let warrantyClaims : Map.Map<Nat, WarrantyTypes.WarrantyClaim>;

  let inviteLinkRoles : Map.Map<Text, CommonTypes.InviteLinkEntry>;

  include MixinViews();
  include OrdersApi(orders, shipments, nextOrderId, nextShipmentId, users, chatMessages, nextChatId);
  include UsersApi(users);
  include WarrantyApi(warrantyRecords, nextWarrantyId, warrantyClaims, nextClaimId, users);
  include InventoryApi(inventoryBatches, inventoryTransactions, nextInventoryId, nextTransactionId, suppliers, nextSupplierId, lowStockAlertPhone, lowStockAlerts, users);
  include SerialsApi(batteryUnits, users);
  include CatalogApi(batteryModels, nextBatteryModelId, users);
  include AccountantApi(orders, users);
  include AdminApi(inviteLinkRoles, users);
  include ProductionReportApi(batteryUnits, users);
};

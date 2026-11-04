-- Restore the original one-to-one menu-photo assignments from the 2026-07-30
-- database backup. URLs point at the deployed public menu-image assets.
UPDATE menu_items
SET image_url = CASE id
  WHEN 'e57949f9-a45a-4c5b-8e79-6cc26375e600' THEN 'https://pasapizzeria.com/7dnj775eqxo_1765441156755.png'
  WHEN '98ee2bef-5fcc-4765-a606-282a8e0ba888' THEN 'https://pasapizzeria.com/o3gufgba0vl_1764667717550.png'
  WHEN '1c9bf9fb-e09c-496e-b58b-4f46923d0c93' THEN 'https://pasapizzeria.com/0yhikwz6ekzb_1764666726416.png'
  WHEN '05ed49cc-5915-4413-8de0-fb94b6fb2f5c' THEN 'https://pasapizzeria.com/fex07cuxjy_1764665798950.png'
  WHEN 'b966d60f-77d0-492a-b8aa-23740352e00a' THEN 'https://pasapizzeria.com/dn3pgcwdask_1764665261503.png'
  WHEN '8d520061-687c-4eab-92bf-9f015216428f' THEN 'https://pasapizzeria.com/86xxwokdiei_1764665919820.png'
  WHEN '35f4a7ff-ffe6-469f-b0f4-bb0859cd6d3a' THEN 'https://pasapizzeria.com/j3ok47kkq2f_1764667672658.png'
  WHEN 'e9e65532-3fa1-49e1-80ea-298eb1923c4f' THEN 'https://pasapizzeria.com/q1txklvmnb_1764676849653.png'
  WHEN '4460eec5-9cc1-4c29-981b-f84e70ee6f7e' THEN 'https://pasapizzeria.com/22xfcgnkfdk_1764667205465.png'
  WHEN '7d6bb19e-09a1-4d4c-8524-cd6e30e93fe9' THEN 'https://pasapizzeria.com/gm1w7uzkxu7_1764667973760.png'
  WHEN '7b512cb9-477d-44be-8f50-7f3db056f3dd' THEN 'https://pasapizzeria.com/vcfpxrbxr2_1764669161636.png'
  WHEN 'ea79ed57-55be-40ca-9a05-818379791af4' THEN 'https://pasapizzeria.com/vizvnza49u8_1764672348276.png'
  WHEN 'fd1636a8-de2d-4f77-8391-faf6cd89191e' THEN 'https://pasapizzeria.com/qflw6r2f83g_1764672306813.png'
  WHEN '64cb5b60-077b-40ef-8020-f018cbefacc7' THEN 'https://pasapizzeria.com/9kjhfz23di5_1764673022363.png'
  WHEN 'c25fbf99-21fa-4a3f-b15b-fdfd7f80a985' THEN 'https://pasapizzeria.com/qaxlob7vxd_1764674569516.png'
  WHEN 'f821b9b9-e654-418a-a100-4867841555a2' THEN 'https://pasapizzeria.com/f9yju7vk9f7_1764676632226.jpg'
  WHEN 'f523c934-bf60-41be-9f1b-9b12c506b050' THEN 'https://pasapizzeria.com/qdm6qu09ny_1764677531542.png'
  WHEN 'ab6d06b2-9d63-49eb-903c-f14bf1c991c5' THEN 'https://pasapizzeria.com/g75aclu43i5_1764682183793.png'
  WHEN '9006a33a-ae74-4483-afee-cf66e787bc08' THEN 'https://pasapizzeria.com/eesdmq7hdz_1764678028258.png'
  WHEN '036e501e-ddce-4004-8874-bd4e5c620c97' THEN 'https://pasapizzeria.com/c7lror2en4f_1764678901537.png'
  WHEN 'b452561c-7c3d-432d-9413-27a4fb08559c' THEN 'https://pasapizzeria.com/5v0p086wl2w_1764679525021.jpg'
  WHEN '6a10a5fe-f642-440e-956d-6caebcc86ced' THEN 'https://pasapizzeria.com/20gbilf8p5c_1764704357845.webp'
  WHEN 'c1ac9f33-49c1-46f1-9cbd-838de675d026' THEN 'https://pasapizzeria.com/agg0m6dkjcp_1764694185397.png'
  WHEN '5c6a33ba-87a9-4864-b3fb-c0060a1e7243' THEN 'https://pasapizzeria.com/9a3s4l2nn3v_1764704632661.jpg'
  WHEN 'da549007-9fa5-4bfe-88c1-321cabbe2e70' THEN 'https://pasapizzeria.com/v1n13dl56sd_1764704233127.webp'
  WHEN '194eeaec-be25-4011-9a24-9b0c1decabb2' THEN 'https://pasapizzeria.com/m57mf4l85tf_1764705139959.jpg'
  WHEN 'b664a93d-3bb9-42e4-97c1-d0ad8a579cfc' THEN 'https://pasapizzeria.com/vbis5cxl45_1764930980922.png'
  WHEN 'cb2845b9-4b96-4252-b1cb-5bf9978f9225' THEN 'https://pasapizzeria.com/byb6l640gr5_1764930754597.png'
  WHEN 'b6adb296-d860-498b-b445-3bae25856621' THEN 'https://pasapizzeria.com/g6lhpnimvkw_1764935417816.jpg'
  WHEN 'bb5ca9f6-c59d-4579-abbf-a7fa149bab6b' THEN 'https://pasapizzeria.com/djml0bhykwn_1764672373474.png'
  WHEN 'd0fd7989-da2e-4c6e-84d0-af94d0237467' THEN 'https://pasapizzeria.com/jra29gjro4_1764931464565.png'
END
WHERE id IN (
  'e57949f9-a45a-4c5b-8e79-6cc26375e600', '98ee2bef-5fcc-4765-a606-282a8e0ba888', '1c9bf9fb-e09c-496e-b58b-4f46923d0c93', '05ed49cc-5915-4413-8de0-fb94b6fb2f5c', 'b966d60f-77d0-492a-b8aa-23740352e00a', '8d520061-687c-4eab-92bf-9f015216428f', '35f4a7ff-ffe6-469f-b0f4-bb0859cd6d3a', 'e9e65532-3fa1-49e1-80ea-298eb1923c4f', '4460eec5-9cc1-4c29-981b-f84e70ee6f7e', '7d6bb19e-09a1-4d4c-8524-cd6e30e93fe9', '7b512cb9-477d-44be-8f50-7f3db056f3dd', 'ea79ed57-55be-40ca-9a05-818379791af4', 'fd1636a8-de2d-4f77-8391-faf6cd89191e', '64cb5b60-077b-40ef-8020-f018cbefacc7', 'c25fbf99-21fa-4a3f-b15b-fdfd7f80a985', 'f821b9b9-e654-418a-a100-4867841555a2', 'f523c934-bf60-41be-9f1b-9b12c506b050', 'ab6d06b2-9d63-49eb-903c-f14bf1c991c5', '9006a33a-ae74-4483-afee-cf66e787bc08', '036e501e-ddce-4004-8874-bd4e5c620c97', 'b452561c-7c3d-432d-9413-27a4fb08559c', '6a10a5fe-f642-440e-956d-6caebcc86ced', 'c1ac9f33-49c1-46f1-9cbd-838de675d026', '5c6a33ba-87a9-4864-b3fb-c0060a1e7243', 'da549007-9fa5-4bfe-88c1-321cabbe2e70', '194eeaec-be25-4011-9a24-9b0c1decabb2', 'b664a93d-3bb9-42e4-97c1-d0ad8a579cfc', 'cb2845b9-4b96-4252-b1cb-5bf9978f9225', 'b6adb296-d860-498b-b445-3bae25856621', 'bb5ca9f6-c59d-4579-abbf-a7fa149bab6b', 'd0fd7989-da2e-4c6e-84d0-af94d0237467'
);
